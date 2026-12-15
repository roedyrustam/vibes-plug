# doku-payment-gateway — Deep Architectural Guide & Recipes

Offloaded via Progressive Disclosure from `SKILL.md`.

## 1. DOKU Checkout Integration (Recommended)


### Backend: Generate Checkout Payment URL

#### Endpoint
- **HTTP Method**: `POST`
- **Sandbox**: `https://api-sandbox.doku.com/checkout/v1/payment`
- **Production**: `https://api.doku.com/checkout/v1/payment`

#### Mandatory Headers
```http
Client-Id: MCH-0001-10791114622547
Request-Id: 2ebffd22-d23e-4368-95ce-5c38f7ddcf86
Request-Timestamp: 2026-10-03T01:30:00Z
Signature: HMACSHA256=1jap2tpgvWt83tG4J7IhEwUrwmMt71OaIk0oL0e6sPM=
Content-Type: application/json
```

> [!IMPORTANT]
> - `Request-Timestamp` MUST be in ISO8601 UTC+0 (`YYYY-MM-DDTHH:mm:ssZ`). For WIB (UTC+7), subtract 7 hours.
> - `Request-Target` is `/checkout/v1/payment`.

#### Signature Generation (Non-SNAP HMAC-SHA256)
1. **Calculate Digest**:
   ```typescript
   const jsonBody = JSON.stringify(body);
   const digest = crypto.createHash('sha256').update(jsonBody, 'utf8').digest('base64');
   ```
2. **Assemble Component String**:
   ```text
   Client-Id:{client_id}\nRequest-Id:{request_id}\nRequest-Timestamp:{timestamp}\nRequest-Target:{request_target}\nDigest:{digest}
   ```
3. **Calculate HMAC-SHA256**:
   ```typescript
   const hmac = crypto.createHmac('sha256', secretKey).update(componentString, 'utf8').digest('base64');
   const signatureHeader = `HMACSHA256=${hmac}`;
   ```

#### Full Request Payload Schema
> **Code Blueprint #1** (`json`, 53 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

> [!TIP]
> To showcase **all** available channels enabled in your DOKU account, simply omit `payment.payment_method_types`.

#### Response Body Highlights
> **Code Blueprint #5** (`json`, 16 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-5).

---


### Frontend Integration (Popup Modal vs Redirect)

#### Approach A: Modal Overlay (Pop-Up Mode)
Import the DOKU Checkout JS SDK and trigger `loadJokulCheckout(url)`:
> **Code Blueprint #6** (`html`, 24 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-6).

#### Approach B: Direct Redirect Mode
For mobile browsers or standard redirects, navigate directly to `response.payment.url`:
```typescript
window.location.href = data.paymentUrl;
```

---


### Order Status & Check Status API (Non-SNAP)

The Check Status API tracks order-level statuses even before the customer selects a specific channel:
- **Endpoint**: `GET https://api-sandbox.doku.com/orders/v1/status/{invoice_number}`
- **Signature for GET**: Does NOT require a Digest.
  ```text
  Client-Id:{client_id}\nRequest-Id:{request_id}\nRequest-Timestamp:{timestamp}\nRequest-Target:/orders/v1/status/{invoice_number}
  ```
- **Statuses**:
  - `order.status`: `ORDER_GENERATED`, `ORDER_EXPIRED`, `ORDER_RECOVERED`.
  - `transaction.status`: `PENDING`, `SUCCESS`, `FAILED`, `EXPIRED`, `REFUNDED`.

---


### Webhook Verification & Atomic Idempotency (DOKU Checkout)

When a customer completes payment via Checkout, DOKU posts an HTTP Notification with headers:
- `Client-Id`, `Request-Id`, `Request-Timestamp`, `Signature: HMACSHA256=...`

> **Code Blueprint #2** (`typescript`, 36 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

---


## 2. Direct API — SNAP BI Standard (Host-to-Host)

For merchants requiring fully custom, native checkout experiences for Virtual Accounts, QRIS, or Direct Debit.


### Step 1: B2B Access Token Generation
- **Endpoint**: `POST /authorization/v1/access-token/b2b`
- **Headers**:
  - `X-CLIENT-KEY`: Merchant Client ID
  - `X-TIMESTAMP`: ISO8601 string (`YYYY-MM-DDTHH:mm:ssZ`)
  - `X-SIGNATURE`: `SHA256withRSA(PrivateKey, X-CLIENT-KEY + "|" + X-TIMESTAMP)` (Base64)
- **Body**: `{"grantType": "client_credentials"}`
- **Response**: `accessToken` (Bearer token, valid for 900 seconds).

```typescript
export function generateSnapB2bSignature(clientId: string, timestamp: string, privateKeyPem: string): string {
  const stringToSign = `${clientId}|${timestamp}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(stringToSign);
  return signer.sign(privateKeyPem, 'base64');
}
```


### Step 2: Transactional Endpoints Signature (HMAC-SHA512)
- **Formula**:
  1. `BodyHash = hex(sha256(minifiedBody)).toLowerCase()`
  2. `StringToSign = HTTPMethod + ":" + EndpointUrl + ":" + AccessToken + ":" + BodyHash + ":" + Timestamp`
  3. `X-SIGNATURE = base64(hmacSha512(ClientSecret, StringToSign))`

> **Code Blueprint #7** (`typescript`, 16 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-7).


### Direct Virtual Account API (`/virtual-accounts/bi-snap-va/v1.1/...`)
1. **DOKU Generated Payment Code (DGPC)**:
   - `POST /virtual-accounts/bi-snap-va/v1.1/transfer-va/create-va`
   - DOKU generates the unique VA number using the bank's BIN.
2. **Merchant Generated Payment Code (MGPC)**:
   - Merchant provides their own payment code conforming to bank BIN rules.
3. **Billing Types**:
   - `FIX_BILL`: Exact amount payment (standard e-commerce).
   - `NO_BILL`: Open amount (donations/wallet top-up).
   - `BILL_VARIABLE_AMOUNT`: Range-based amount.
   - `PARTIAL_AMOUNT`: Installment or partial payments (BNI, CIMB, Danamon).
4. **Maintenance Endpoints**:
   - Update VA: `PUT /virtual-accounts/bi-snap-va/v1.1/transfer-va/update-va`
   - Delete VA: `DELETE /virtual-accounts/bi-snap-va/v1.1/transfer-va/delete-va`


### Direct QRIS API (`/snap-adapter/b2b/v1.0/qr/...`)
1. **Generate QRIS**:
   - `POST /snap-adapter/b2b/v1.0/qr/qr-mpm-generate`
   - Request includes `partnerReferenceNo`, `amount.value` (format `10000.00`), `merchantId`, `terminalId`, `additionalInfo.postalCode`.
   - Response returns `qrContent` string (EMVCo payload) for rendering dynamic QR code.
2. **Query QRIS**: `POST /snap-adapter/b2b/v1.0/qr/qr-mpm-query`
3. **Cancel / Expire QRIS**: `POST /snap-adapter/b2b/v1.0/qr/qr-expire`
4. **Refund QRIS**: `POST /snap-adapter/b2b/v1.0/qr/qr-mpm-refund`

---


## 3. Direct API — Non-SNAP Channels


### Credit Card Payment Page (`/credit-card/v1/payment-page`)
For non-PCI DSS merchants wanting a customized branded card checkout page:
- **Method**: `POST`
- **Headers**: Non-SNAP `Client-Id`, `Request-Id`, `Request-Timestamp`, `Signature` (HMAC-SHA256 with Digest).
- **Body**: `order`, `customer`, `payment.type` (`"SALE"` or `"AUTHORIZE"`), `override_configuration.themes` (custom colors and logos).
- **Flow**: Redirects customer to DOKU 3D-Secure authentication, then returns to `callback_url`.


### OVO Push Payment (`/ovo-emoney/v1/payment`)
Initiates an instant push payment notification directly to customer's OVO mobile app:
- **Method**: `POST`
- **Body**:
  ```json
  {
    "client": { "id": "MCH-0001-10791114622547" },
    "order": { "invoice_number": "INV-20261003-0002", "amount": 50000 },
    "ovo_info": { "ovo_id": "081234567890" },
    "security": { "check_sum": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" }
  }
  ```
- **Checksum Calculation**:
  ```typescript
  const checkSum = crypto.createHash('sha256')
    .update(`${amount}${clientId}${invoiceNumber}${ovoId}${secretKey}`, 'utf8')
    .digest('hex');
  ```
- **Wait Time**: The backend request waits up to **70 seconds** for the customer to confirm the payment on their phone.

---


## Complete TypeScript Implementation (DOKU Checkout & SNAP Direct)

> **Code Blueprint #3** (`typescript`, 148 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

---


### Common Pitfalls to Avoid

| Anti-Pattern | Issue | Solution |
|---|---|---|
| Using HMAC-SHA512 for DOKU Checkout | `401 Unauthorized / Invalid Signature` | DOKU Checkout uses **Non-SNAP HMAC-SHA256** with body `Digest`. |
| Using HMAC-SHA256 for SNAP BI Direct | `401 Unauthorized` | SNAP BI transactional endpoints strictly require **HMAC-SHA512** with lowercase hex SHA-256 body hash. |
| Forgetting `CHANNEL-ID: H2H` in SNAP | Bad request | SNAP BI Direct host-to-host APIs require `CHANNEL-ID: H2H` header. |
| Inverting `Request-Target` in Webhook | Signature validation fails | For incoming webhooks, `Request-Target` is the merchant's endpoint path (e.g., `/api/webhooks/doku/checkout`). |
| OVO Push timeout too short | premature failure | OVO push payments require up to **70 seconds** client timeout while the user confirms on mobile. |
| Non-atomic database updates | Race condition double top-up | Always guard webhook fulfillments with atomic SQL updates (`WHERE status = 'PENDING'`). |


### Atomic PostgreSQL Settlement & Idempotent Webhook State Machine

Guarantee exactly-once order fulfillment on DOKU Checkout or SNAP BI webhooks by combining `X-EXTERNAL-ID` / `Request-Id` deduplication with a conditional SQL state transition (`WHERE status = 'PENDING'`):

> **Code Blueprint #4** (`typescript`, 45 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-4).

