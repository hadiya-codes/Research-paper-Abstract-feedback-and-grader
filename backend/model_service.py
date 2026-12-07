import re
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification

MODEL_PATH = "scibert_model"

tokenizer = AutoTokenizer.from_pretrained(MODEL_PATH)
model = AutoModelForSequenceClassification.from_pretrained(MODEL_PATH)
model.eval()


def split_sentences(text):
    parts = re.split(r'(?<=[.!?])\s+', text.strip())
    sentences = []
    for p in parts:
        cleaned = p.strip()
        if cleaned:
            sentences.append(cleaned)
    return sentences


def predict_sentence_label(sentence):
    inputs = tokenizer(
        sentence,
        return_tensors="pt",
        truncation=True,
        padding=True,
        max_length=128
    )
    with torch.no_grad():
        outputs = model(**inputs)
        probs = torch.softmax(outputs.logits, dim=1)[0]
        pred_id = int(torch.argmax(probs).item())
        confidence = round(float(probs[pred_id].item()) * 100, 1)

    label = model.config.id2label.get(pred_id, "BACKGROUND")
    return label, confidence


def analyze_abstract(abstract_text):
    sentences = split_sentences(abstract_text)
    if not sentences:
        return {
            "score": 0.0,
            "grade": "Incomplete",
            "sentences": [],
            "present_sections": [],
            "missing_sections": ["BACKGROUND", "OBJECTIVE", "METHODS", "RESULTS", "CONCLUSIONS"],
            "feedback": ["Please enter a valid research abstract."]
        }

    all_sections = ["BACKGROUND", "OBJECTIVE", "METHODS", "RESULTS", "CONCLUSIONS"]
    sentence_results = []
    found_labels = []

    for sent in sentences:
        label, conf = predict_sentence_label(sent)
        found_labels.append(label)
        word_count = len(sent.split())
        sentence_results.append({
            "text": sent,
            "label": label,
            "confidence": conf,
            "words": word_count
        })

    present_sections = []
    missing_sections = []
    for sec in all_sections:
        if sec in found_labels:
            present_sections.append(sec)
        else:
            missing_sections.append(sec)

    coverage_score = (len(present_sections) / len(all_sections)) * 6.0

    good_length_count = 0
    for item in sentence_results:
        if 8 <= item["words"] <= 40:
            good_length_count += 1

    length_score = (good_length_count / len(sentence_results)) * 4.0
    total_score = round(min(10.0, coverage_score + length_score), 1)

    if total_score >= 8.0:
        grade = "Strong"
    elif total_score >= 5.5:
        grade = "Moderate"
    else:
        grade = "Needs Improvement"

    feedback = []
    if "OBJECTIVE" in missing_sections:
        feedback.append("Study ka clear objective/goal add karein ke aap is research se kya hasil karna chahte hain.")
    if "METHODS" in missing_sections:
        feedback.append("Methodology section add karein (dataset, model, ya procedure ki detail).")
    if "RESULTS" in missing_sections:
        feedback.append("Results section add karein aur possible ho to numbers/metrics (accuracy, F1, improvement) likhein.")
    if "CONCLUSIONS" in missing_sections:
        feedback.append("Conclusion/takeaway add karein ke findings ka practical faida kya hai.")

    for item in sentence_results:
        if item["words"] > 40:
            feedback.append(f"Yeh sentence thora lamba ({item['words']} words) hai, isay do chote sentences mein todhein: \"{item['text'][:65]}...\"")
            break

    if not feedback:
        feedback.append("Abstract structure aur sentence length dono ache hain; bas final proofreading kar lein.")

    return {
        "score": total_score,
        "grade": grade,
        "sentences": sentence_results,
        "present_sections": present_sections,
        "missing_sections": missing_sections,
        "feedback": feedback
    }
