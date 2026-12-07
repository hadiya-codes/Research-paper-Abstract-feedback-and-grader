# Research Abstract Grader

An NLP-powered web application that automatically evaluates and grades academic research abstracts using a fine-tuned SciBERT model.

## Overview

Writing a clear, well-structured research abstract is essential for academic publications. **Research Abstract Grader** uses domain-specific Natural Language Processing to analyze submitted abstracts and provide automated quality classification and grading feedback through a fast web interface.

## Key Features

- **Domain-Specific NLP Model:** Fine-tuned `allenai/scibert_scivocab_uncased` (SciBERT) for scientific text sequence classification.
- **High Classification Accuracy:** Achieved **84.8% test accuracy** on research abstract evaluation.
- **Fast Inference API:** Built with **FastAPI** and **Uvicorn** for low-latency predictions.
- **Modular Architecture:** Clean separation between the FastAPI backend and the frontend web interface.

## Tech Stack

- **Machine Learning / NLP:** Python, PyTorch, Hugging Face Transformers (`allenai/scibert_scivocab_uncased`)
- **Backend:** FastAPI, Uvicorn
- **Frontend:** HTML, CSS, JavaScript

## Project Structure

```text
research-abstract-grader/
├── backend/                # FastAPI application and model inference logic
├── frontend/               # Separated web interface files
├── requirements.txt        # Python dependencies
├── .gitignore              # Ignored files and model weights
└── README.md               # Project documentation