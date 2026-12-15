---
name: ai-safety-governance-expert
description: "AI safety, guardrails (NeMo, Llama Guard), bias audit, EU AI Act / Keamanan AI, guardrail (NeMo, Llama Guard), dan tata kelola AI."
author: "Roedy Rustam"
version: "5.2.0"

---

# AI Safety, Governance, and Responsible AI Expert

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
- **Prompt Defense & Firewalls**: `prompt-injection-firewall`, `ai-prompt-engineering-expert`
- **Red Teaming & Security**: `autonomous-red-teamer`, `zero-trust-secret-vault`
- **Compliance & Privacy**: `compliance-gdpr-privacy-expert`, `formal-spec-z3-verifier`
- **Model Evaluation & Memory**: `ai-llm-integration-expert`, `session-memory-manager`, `agentic-memory-architect`
- **Lifecycle & Hardening**: `zero-to-prod-orchestrator`, `production-ready-hardener`, `anti-slop`, `brainstorming`

### 1. Constitutional AI Enforcement
Define constitutional rules as structured guardrails for all AI operations. Implement policies at multiple interception points: pre-generation, post-generation, and retrieval.

### Principles & Configuration
- Embed constitution directly into system prompts.
- Implement explicit Colang 2.0 flows for conversational state management.
- Abort sequences when user prompts violate strict constitutional principles.

> **Code Blueprint #5** (`yaml`, 24 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

## 2. Runtime Safety Guardrails / Pembatasan Keamanan Saat Berjalan

Implement layered defense mechanisms to intercept unsafe input and redact sensitive output. Utilize state-of-the-art moderation models such as Llama Guard 3.

### Layered Defense Architecture
1. **System Prompt**: Set boundaries and behavior guidelines.
2. **Input Filter**: Scan for prompt injection, jailbreaks, and restricted topics (PII, hate speech).
3. **Model Generation**: Generate response using the core LLM.
4. **Output Filter**: Redact PII, filter toxicity, and enforce factuality checking.
5. **Delivery**: Send safe response to the user.

> **Code Blueprint #1** (`typescript`, 26 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

## 3. Hallucination Detection & Grounding / Deteksi Halusinasi & Grounding

Employ grounding techniques and retrieval-augmented verification to minimize hallucinations. Implement real-time factuality metrics on generated text.

### Citation Verification Pipeline
- **Claim Extraction**: Extract factual claims from the response.
- **Source Matching**: Retrieve grounding documents for each claim.
- **Confidence Scoring**: Calculate factuality using NLI (Natural Language Inference) models.

> **Code Blueprint #2** (`python`, 25 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

## 4. Automated Bias Auditing / Audit Bias Otomatis

Continuously monitor AI systems for demographic parity, equal opportunity, and equalized odds.

### Audit Pipeline
1. **Test Suite**: Run standardized prompts targeting various demographics.
2. **Metric Collection**: Evaluate embeddings and outputs for representational and allocative harms.
3. **Report**: Aggregate fairness metrics into actionable dashboards.
4. **Remediation**: Apply fairness constraints during fine-tuning.

> **Code Blueprint #3** (`python`, 25 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

## 5. AI Model Cards & Documentation / Kartu Model & Dokumentasi AI

Maintain standardized Model Cards for transparency and accountability, automatically generated from evaluation results.

### Required Model Card Sections
- **Intended Use**: Primary use cases and out-of-scope applications.
- **Limitations**: Known failure modes and biases.
- **Training Data**: Overview of pre-training and fine-tuning datasets, including opt-out mechanisms.
- **Performance Metrics**: Standardized benchmark scores (MMLU, HumanEval) and fairness metrics.
- **Ethical Considerations**: Mitigation strategies for potential harms.

## 6. AI Compliance Matrix / Matriks Kepatuhan AI

Map AI deployments against global regulatory frameworks. Implement automated risk classification checks.

### Frameworks & Controls
- **EU AI Act**: Classify systems as Unacceptable (prohibited), High Risk (strict requirements), Limited (transparency required), or Minimal.
- **NIST AI RMF**: Implement Govern, Map, Measure, and Manage functions.
- **GDPR Article 22**: Ensure human-in-the-loop (HITL) for automated decision-making.
- **SOC2**: Implement AI-specific data isolation and auditing controls.

```python
# Risk classification decision tree
def classify_eu_ai_act_risk(system_purpose, employs_biometrics, affects_safety):
    if system_purpose in ["social_scoring", "subliminal_manipulation"]:
        return "UNACCEPTABLE_RISK"

    if employs_biometrics or affects_safety or system_purpose in ["employment", "education", "credit_scoring"]:
        return "HIGH_RISK"

    if system_purpose in ["chatbot", "deepfake", "emotion_recognition"]:
        return "LIMITED_RISK"

    return "MINIMAL_RISK"
```

## 7. Content Provenance & Watermarking / Asal Konten & Watermarking

Ensure transparency in AI-generated outputs by embedding provenance data.

### Implementation Strategies
- **C2PA Credentials**: Attach cryptographic content credentials to AI-generated images and audio.
- **Invisible Text Watermarking**: Alter token probabilities during generation (e.g., SynthID text) to embed a detectable signature.
- **Clear Disclosures**: Always present visible labels indicating content is AI-generated, especially for synthetic media and bots.

## 8. Cryptographic C2PA Provenance Manifest Signer & High-Risk HITL Gate / Penandatangan Provenance C2PA & Gerbang HITL Risiko Tinggi

Sign AI-generated artifacts with a verifiable Ed25519 C2PA-aligned provenance manifest and enforce Human-in-the-Loop (HITL) cryptographic sign-off before executing EU AI Act `HIGH_RISK` automated decisions:

> **Code Blueprint #4** (`typescript`, 61 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

### Hard Guardrails (Declarative Invariants)
- **EU AI Act Prohibited Risk Blocking**: MUST reject any system classified as `UNACCEPTABLE_RISK` (`social_scoring`, `subliminal_manipulation`) before model invocation.
- **GDPR Art. 22 High-Risk HITL Enforcement**: MUST require a verified `humanReviewerSignOffId` before finalizing decisions in `HIGH_RISK` domains (`employment`, `credit_scoring`, `biometrics`, `education`).
- **Pre/Post Runtime Safety Guardrails**: MUST run input prompt-injection/toxicity classification (`LlamaGuard` / NeMo Guardrails) and post-generation PII redaction before returning model output.
- **NLI Factuality Grounding Check**: MUST verify RAG-grounded responses using Natural Language Inference entailment scoring and flag claims below the `0.7` grounding threshold.
- **Cryptographic Provenance Attestation**: MUST attach a signed provenance manifest (`SHA-256` output digest + `Ed25519` signature) to synthetic media and high-impact AI artifacts.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `ai-safety-governance-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
