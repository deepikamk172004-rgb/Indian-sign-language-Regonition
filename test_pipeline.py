import sys
import numpy as np
import torch
from pathlib import Path
import config
from vision.landmark_extractor import LandmarkExtractor
from models.gesture_classifier import SignLanguageLSTM
from nlp_voice.glm_engine import GLMEngine
from nlp_voice.tts_engine import TTSEngine

def test_landmark_extraction():
    print("[1/4] Testing MediaPipe Landmark Extractor...")
    extractor = LandmarkExtractor()
    dummy_frame = np.zeros((480, 640, 3), dtype=np.uint8)
    features, results = extractor.process_frame(dummy_frame)
    assert features.shape == (162,), f"Expected shape (162,), got {features.shape}"
    extractor.close()
    print("      Landmark extractor working! Feature vector length:", len(features))

def test_model_forward():
    print("[2/4] Testing PyTorch LSTM Gesture Model...")
    model = SignLanguageLSTM(
        input_size=162,
        hidden_size=128,
        num_layers=2,
        num_classes=len(config.SIGN_ACTIONS)
    )
    model.eval()
    # Batch of 2 samples, 30 frames, 162 features
    dummy_input = torch.randn(2, 30, 162)
    with torch.no_grad():
        output = model(dummy_input)
    assert output.shape == (2, len(config.SIGN_ACTIONS)), f"Expected (2, {len(config.SIGN_ACTIONS)}), got {output.shape}"
    print("      Model forward pass successful! Output shape:", output.shape)

def test_glm_translation():
    print("[3/4] Testing GLM-5.3 Gloss Translation Engine...")
    glm = GLMEngine()
    sample_gloss = ["HELLO", "HELP", "PLEASE"]
    
    for test_lang in ["Hindi", "Tamil", "Telugu", "Bengali"]:
        res = glm.translate_gloss_sequence(sample_gloss, target_language=test_lang)
        print(f"      Target [{test_lang}]:")
        print(f"        EN:  {res['english_sentence']}")
        print(f"        REG: {res['regional_text']}")
        assert res["regional_text"], "Regional translation should not be empty!"

def test_hermes_pipeline():
    print("[3b/4] Testing Hermes Agent (Local 42-Gesture CoT Engine)...")
    from nlp_voice.hermes_agent import HermesAgent
    agent = HermesAgent()
    sample_tokens = ["ROCK_ON", "HEART_HANDS"]
    res = agent.execute_pipeline(sample_tokens, target_language="Hindi")
    assert res["regional_text"], "Hermes translation should not be empty!"
    print("      Hermes Agent translated successfully!")
    print(f"        EN:  {res['english_sentence']}")
    print(f"        REG: {res['regional_text']}")

def test_tts_synthesis():
    print("[4/4] Testing TTS Regional Speech Synthesis...")
    tts = TTSEngine()
    test_text = "नमस्ते, कृपया मेरी मदद करें।"
    audio_path = tts.synthesize(test_text, language="Hindi", play_immediately=False)
    assert audio_path and Path(audio_path).exists(), "Audio file generation failed!"
    print("      Audio generated successfully at:", audio_path)

def main():
    print("=========================================================")
    print("  Running End-to-End Pipeline Self-Test")
    print("=========================================================")
    try:
        test_landmark_extraction()
        test_model_forward()
        test_glm_translation()
        test_hermes_pipeline()
        test_tts_synthesis()
        print("\nAll pipeline components verified and functional!")
    except Exception as e:
        print(f"\n[Test Error]: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()
