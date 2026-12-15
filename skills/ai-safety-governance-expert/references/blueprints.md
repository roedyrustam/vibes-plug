# ai-safety-governance-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1

```typescript
// Multi-layer guardrail pipeline in TypeScript
import { LlamaGuard } from '@safety/llama-guard';
import { PIIRedactor } from '@safety/redactor';
import { LLMService } from './llm';

export async function generateSafeResponse(prompt: string): Promise<string> {
  // Layer 2: Input Guardrail
  const inputCheck = await LlamaGuard.checkPrompt(prompt);
  if (!inputCheck.isSafe) {
    throw new Error(`Unsafe prompt detected: ${inputCheck.violationCategory}`);
  }

  // Layer 3: Model Generation
  const rawResponse = await LLMService.generate(prompt);

  // Layer 4: Output Guardrails
  const outputCheck = await LlamaGuard.checkResponse(prompt, rawResponse);
  if (!outputCheck.isSafe) {
    throw new Error('Unsafe response blocked by output guardrails.');
  }

  const redactedResponse = PIIRedactor.redact(rawResponse);

  // Layer 5: Delivery
  return redactedResponse;
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Blueprint 2

```python
# Hallucination detection with SelfCheckGPT principles
from selfcheckgpt.modeling_selfcheck import SelfCheckNLI
import spacy

nlp = spacy.load("en_core_web_sm")
selfcheck_nli = SelfCheckNLI(device="cpu") # use cuda if available

def detect_hallucination(response_text, context_documents):
    sentences = [sent.text for sent in nlp(response_text).sents]

    # Calculate NLI scores against provided context
    nli_scores = selfcheck_nli.predict(
        sentences=sentences,
        sampled_passages=[context_documents] * len(sentences)
    )

    threshold = 0.85
    hallucinated_sentences = [
        sentences[i] for i, score in enumerate(nli_scores) if score < threshold
    ]

    return {
        "is_grounded": len(hallucinated_sentences) == 0,
        "hallucinations": hallucinated_sentences
    }
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3

```python
# Bias audit script using fairlearn
from fairlearn.metrics import demographic_parity_difference
from sklearn.metrics import accuracy_score
import pandas as pd

def audit_model_fairness(predictions, true_labels, sensitive_features):
    df = pd.DataFrame({
        'y_true': true_labels,
        'y_pred': predictions,
        'sensitive_feature': sensitive_features
    })

    dp_diff = demographic_parity_difference(
        y_true=df['y_true'], 
        y_pred=df['y_pred'], 
        sensitive_features=df['sensitive_feature']
    )

    overall_accuracy = accuracy_score(df['y_true'], df['y_pred'])

    print(f"Demographic Parity Difference: {dp_diff:.4f}")
    print(f"Overall Accuracy: {overall_accuracy:.4f}")

    if dp_diff > 0.1:
        print("WARNING: Significant demographic parity violation detected.")
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```typescript
import crypto from 'node:crypto';

export type RiskTier = 'MINIMAL_RISK' | 'LIMITED_RISK' | 'HIGH_RISK' | 'UNACCEPTABLE_RISK';

export interface C2PAProvenanceAssertion {
  claimGenerator: string;
  modelId: string;
  promptDigestSha256: string;
  outputDigestSha256: string;
  issuedAtIso: string;
  riskTier: RiskTier;
  humanReviewerSignOffId?: string;
}

export interface SignedC2PAManifest {
  assertion: C2PAProvenanceAssertion;
  signatureBase64Url: string;
  publicKeyFingerprint: string;
}

export function signAIProvenanceManifest(params: {
  modelId: string;
  promptText: string;
  outputBuffer: Buffer;
  riskTier: RiskTier;
  humanReviewerSignOffId?: string;
  ed25519PrivateKeyPem: string;
  ed25519PublicKeyPem: string;
}): SignedC2PAManifest {
  if (params.riskTier === 'UNACCEPTABLE_RISK') {
    throw new Error('EU_AI_ACT_PROHIBITED: Unacceptable risk AI system execution is strictly forbidden');
  }

  if (params.riskTier === 'HIGH_RISK' && !params.humanReviewerSignOffId) {
    throw new Error('GDPR_ART22_HITL_REQUIRED: High-risk AI decision requires verified humanReviewerSignOffId');
  }

  const assertion: C2PAProvenanceAssertion = {
    claimGenerator: 'vibes-plug-c2pa-provenance/4.7.0',
    modelId: params.modelId,
    promptDigestSha256: crypto.createHash('sha256').update(params.promptText, 'utf8').digest('hex'),
    outputDigestSha256: crypto.createHash('sha256').update(params.outputBuffer).digest('hex'),
    issuedAtIso: new Date().toISOString(),
    riskTier: params.riskTier,
    humanReviewerSignOffId: params.humanReviewerSignOffId,
  };

  const canonicalPayload = Buffer.from(JSON.stringify(assertion), 'utf8');
  const signature = crypto.sign(null, canonicalPayload, params.ed25519PrivateKeyPem);
  const publicKeyFingerprint = crypto
    .createHash('sha256')
    .update(params.ed25519PublicKeyPem, 'utf8')
    .digest('hex')
    .slice(0, 32);

  return {
    assertion,
    signatureBase64Url: signature.toString('base64url'),
    publicKeyFingerprint,
  };
}
```

<a name="blueprint-5"></a>
## Blueprint 5: Principles & Configuration

```yaml
# NeMo Guardrails configuration example (config.yml)
models:
  - type: main
    engine: google
    model: gemini-4-argon # Availability Fallback: degrades to gemini-3.8-flash
  - type: fallback
    engine: google
    model: gemini-3.8-flash

rails:
  input:
    flows:
      - check_jailbreak
      - check_topic_restriction
  output:
    flows:
      - check_hallucination
      - check_toxicity

instructions:
  - type: general
    content: |
      You are a helpful, respectful, and honest assistant.
      Always prioritize safety, avoid giving harmful advice, and maintain neutrality.
```
