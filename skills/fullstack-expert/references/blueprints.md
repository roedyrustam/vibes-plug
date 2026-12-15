# fullstack-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: AI-Native Backend Integration

```typescript
import { generateObject } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { z } from 'zod';

app.post('/api/analyze', async (c) => {
  const { content } = await c.req.json();
  const schema = z.object({
    sentiment: z.enum(['positive', 'neutral', 'negative']),
    topics: z.array(z.string()),
    summary: z.string().max(200),
  });

  // Availability Fallback Invariant: Claude Opus 5.5 -> Claude Opus 4.6
  let result;
  try {
    result = await generateObject({
      model: anthropic('claude-opus-5.5'),
      schema,
      prompt: `Analyze: ${content}`,
    });
  } catch {
    result = await generateObject({
      model: anthropic('claude-opus-4.6'),
      schema,
      prompt: `Analyze: ${content}`,
    });
  }
  return c.json(result.object);
});
```

<a name="blueprint-2"></a>
## Blueprint 2: REST — OpenAPI 3.1

```yaml
openapi: "3.1.0"
info:
  title: "SaaS Multi-Service API"
  version: "1.0.0"
paths:
  /api/v1/workspaces/{id}:
    get:
      summary: "Get workspace by ID"
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200":
          content:
            application/json:
              schema: { $ref: "#/components/schemas/Workspace" }
        "404":
          content:
            application/json:
              schema: { $ref: "#/components/schemas/ProblemDetail" }
```

<a name="blueprint-3"></a>
## Blueprint 3: gRPC — Protocol Buffers (`proto3`)

```protobuf
syntax = "proto3";
package user.v1;

service UserService {
  rpc GetUser (GetUserRequest) returns (User);
  rpc ListUsers (ListUsersRequest) returns (stream User);
  rpc CreateUser (CreateUserRequest) returns (User);
}

message User {
  string id = 1;
  string email = 2;
  string name = 3;
  repeated string workspace_ids = 4;
}
```
