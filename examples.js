'use strict';
const examples = {
  "reference": "You may return unopened items within 30 days. Standard shipping costs $5. Gift cards are not refundable.",
  "cases": [
    {
      "name": "Supported",
      "answer": "You can return unopened items within 30 days.",
      "expected": ["supported"]
    },
    {
      "name": "Unsupported",
      "answer": "We provide prepaid return labels.",
      "expected": ["unsupported"]
    },
    {
      "name": "Mixed",
      "answer": "Standard shipping costs $5 and express shipping is free.",
      "expected": ["supported", "unsupported"]
    },
    {
      "name": "Contradictions",
      "answer": "Gift cards are refundable. Standard shipping costs $8.",
      "expected": ["contradicted", "contradicted"]
    },
    {
      "name": "Off topic",
      "answer": "Our store has a rooftop garden.",
      "expected": ["unsupported"]
    }
  ]
};
if (typeof module !== "undefined") module.exports = examples;
