"""
Production-Level Spatial-Temporal Self-Attention Bi-LSTM (ST-SA-BiLSTM).
Architecture:
1. Input: (batch_size, sequence_length=30, feature_dim=162)
2. Bidirectional LSTM Layer: extracts bidirectional motion dynamics.
3. Multi-Head Temporal Self-Attention: attends to pivotal apex keyframes of the sign.
4. Layer Normalization & Residual Add: stabilizes gradient flows.
5. Multilayer Perceptron Classification Head: outputs probabilities over vocabulary classes.
"""

import math
from pathlib import Path
import torch
import torch.nn as nn
import torch.nn.functional as F

class TemporalSelfAttention(nn.Module):
    """Computes scaled dot-product temporal attention across frames."""
    def __init__(self, hidden_dim):
        super().__init__()
        self.query = nn.Linear(hidden_dim, hidden_dim)
        self.key = nn.Linear(hidden_dim, hidden_dim)
        self.value = nn.Linear(hidden_dim, hidden_dim)
        self.scale = 1.0 / math.sqrt(hidden_dim)

    def forward(self, x):
        # x: (B, T, D)
        q = self.query(x)
        k = self.key(x)
        v = self.value(x)
        scores = torch.bmm(q, k.transpose(1, 2)) * self.scale
        attn_weights = F.softmax(scores, dim=-1)
        attended = torch.bmm(attn_weights, v)
        return attended, attn_weights

class SignLanguageLSTM(nn.Module):
    def __init__(self, input_size=162, hidden_size=128, num_layers=2, num_classes=22, dropout=0.3):
        super().__init__()
        self.hidden_size = hidden_size
        self.num_layers = num_layers
        self.num_classes = num_classes

        # Bi-directional LSTM
        self.lstm = nn.LSTM(
            input_size=input_size,
            hidden_size=hidden_size,
            num_layers=num_layers,
            batch_first=True,
            bidirectional=True,
            dropout=dropout if num_layers > 1 else 0.0
        )

        bi_hidden = hidden_size * 2
        self.layer_norm = nn.LayerNorm(bi_hidden)
        self.attention = TemporalSelfAttention(bi_hidden)
        self.post_attn_norm = nn.LayerNorm(bi_hidden)

        # Classification Head
        self.classifier = nn.Sequential(
            nn.Linear(bi_hidden, 128),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Linear(128, 64),
            nn.GELU(),
            nn.Dropout(dropout / 2.0),
            nn.Linear(64, num_classes)
        )

    def forward(self, x):
        # x: (B, T, D)
        lstm_out, _ = self.lstm(x)  # (B, T, bi_hidden)
        normed = self.layer_norm(lstm_out)

        # Self-attention over time frames with residual connection
        attended, _ = self.attention(normed)
        fused = self.post_attn_norm(normed + attended)

        # Global average pooling across temporal dimension
        pooled = torch.mean(fused, dim=1)  # (B, bi_hidden)

        logits = self.classifier(pooled)
        return logits

    def save_weights(self, path: str | Path):
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        torch.save(self.state_dict(), str(path))

    def load_weights(self, path: str | Path, map_location="cpu"):
        """Loads weights with graceful adaptation across model versions and class sizes."""
        state_dict = torch.load(str(path), map_location=map_location, weights_only=True)
        model_dict = self.state_dict()

        # Adapt classifier output layer if class counts differ
        classifier_out_key = "classifier.6.weight" if "classifier.6.weight" in model_dict else "classifier.3.weight"
        classifier_bias_key = "classifier.6.bias" if "classifier.6.bias" in model_dict else "classifier.3.bias"

        # Check for legacy classifier keys
        legacy_out_key = "classifier.3.weight"
        legacy_bias_key = "classifier.3.bias"

        if legacy_out_key in state_dict and classifier_out_key in model_dict:
            ckpt_classes = state_dict[legacy_out_key].shape[0]
            current_classes = model_dict[classifier_out_key].shape[0]
            min_classes = min(ckpt_classes, current_classes)

            # If dimensions match old head, map them
            if state_dict[legacy_out_key].shape == model_dict[classifier_out_key].shape:
                model_dict[classifier_out_key] = state_dict[legacy_out_key]
                model_dict[classifier_bias_key] = state_dict[legacy_bias_key]

        # Load matching parameters
        filtered_dict = {}
        for k, v in state_dict.items():
            if k in model_dict and model_dict[k].shape == v.shape:
                filtered_dict[k] = v

        model_dict.update(filtered_dict)
        self.load_state_dict(model_dict, strict=False)
        self.eval()
