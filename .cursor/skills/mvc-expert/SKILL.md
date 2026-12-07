---
name: mvc-expert
description: "Refactor legacy codebases into clean and scalable MVC architecture / Refaktor codebase legacy menjadi arsitektur MVC yang bersih."
author: "Roedy Rustam"
version: "4.8.0"

---

# PHP MVC Expert & Modernization

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with domain skills:
- **Modernization & Translation**: `legacy-code-translator` (migrating legacy PHP to modern stacks like Next.js, Node.js, Go, or Laravel) and `zero-tech-debt-auditor` (eradicating dead spaghetti scripts).
- **Architecture & Routing**: `mpa-orchestrator` (centralized Front Controller and shared layouts) and `api-design-expert` (converting raw PHP endpoints into RESTful APIs).
- **Security & Database**: `database-orm-expert` (migrating raw `mysql_*` to PDO prepared statements) and `zero-trust-secret-vault` (replacing hardcoded credentials with `.env`).
- **Quality & Anti-Slop**: `anti-slop` (eliminating code smells, strict type declarations `declare(strict_types=1);`).
- **Orchestration**: `brainstorming` and `zero-to-prod-orchestrator`.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `fullstack-expert`, `js-backend-expert`, `python-programming-expert`

### Description
This skill provides the agent with structured protocols, coding patterns, and architectural guidelines to audit, refactor, and modernize legacy/obsolete PHP codebases (plain spaghetti PHP) into a clean, modern, secure, and scalable Model-View-Controller (MVC) structure adhering to PSR standards and modern PHP (v8.2+) capabilities.

### Instructions

#### 1. Audit Protocol for Legacy PHP
Before writing new structures, run a detailed audit on the legacy files to map out:
- **Routing & Entry Points**: Identify raw `.php` files acting as endpoints (e.g., `about.php`, `contact.php`, `process.php`).
- **Data Access & SQL**: Find inline SQL queries, string-concatenated queries (SQL Injection risks), and direct `mysqli` or `mysql_*` usages.
- **Session & Global State**: Identify direct session mutations (`$_SESSION`), raw cookies, and unchecked global variables (`$_GET`, `$_POST`, `$_REQUEST`).
- **Spaghetti Mixing**: Locate files where database connection, business logic, session validation, and HTML rendering are in a single script.
- **Hardcoded Secrets**: Identify database credentials, API keys, and configurations defined inside individual files.

#### 2. Modernization Strategy & Composer Setup
Apply a standard project directory structure and initialize dependency management:
- **PSR-4 Autoloading**: Create a `composer.json` file and define namespace mappings:
  ```json
  {
    "autoload": {
      "psr-4": {
        "App\\": "src/"
      }
    }
  }
  ```
- **Standard Directory Structure**:
  - `public/`: Single entry point containing `index.php` (Front Controller), assets (CSS, JS), and uploaded files.
  - `src/`: Root namespace for MVC structure (`src/Models/`, `src/Controllers/`, `src/Views/`, `src/Core/`).
  - `config/`: Database configurations, router configurations, and app configurations.
  - `.env` & `.env.example`: Store environment configurations.

#### 3. Implementing MVC Architecture
Refactor the spaghetti code into distinct MVC layers:
- **Front Controller (Unified Routing)**:
  Use a clean routing engine (like AltoRouter or a lightweight custom router) in `public/index.php`. Map all requests through a single file using `.htaccess` or server redirects:
  ```php
  // public/index.php
  require_once __DIR__ . '/../vendor/autoload.php';
  
  $router = new App\Core\Router();
  $router->add('GET', '/', 'HomeController@index');
  $router->add('GET', '/users', 'UserController@index');
  $router->dispatch($_SERVER['REQUEST_URI'], $_SERVER['REQUEST_METHOD']);
  ```
- **Models**:
  Isolate all database access inside Model classes. Implement prepared statements using PDO:
  ```php
  namespace App\Models;
  use App\Core\Database;
  use PDO;

  class User {
      private PDO $db;
      public function __construct() {
          $this->db = Database::getInstance()->getConnection();
      }
      public function getAll(): array {
          $stmt = $this->db->prepare("SELECT id, name, email FROM users ORDER BY name ASC");
          $stmt->execute();
          return $stmt->fetchAll(PDO::FETCH_ASSOC);
      }
  }
  ```
- **Controllers**:
  Extract requests and input parameters, invoke models, and return/render views:
  ```php
  namespace App\Controllers;
  use App\Models\User;

  class UserController {
      public function index(): void {
          $model = new User();
          $users = $model->getAll();
          render_view('users/index', ['users' => $users]);
      }
  }
  ```
- **Views**:
  Never echo HTML directly in controllers. Implement clean PHP template rendering or integrate a lightweight template engine like Twig. Ensure all HTML output is properly escaped.

#### 4. Security Enhancements
Integrate the following standard security gates during refactoring:
- **SQL Injection Prevention**: Enforce prepared statements with parameters for every SQL query.
- **XSS Prevention**: Build or use a global escape helper (e.g., `htmlspecialchars($str, ENT_QUOTES, 'UTF-8')`) for all dynamic view output.
- **CSRF Protection**: Generate and validate CSRF tokens for all state-changing requests (`POST`, `PUT`, `DELETE`).
- **Secrets Management**: Load configuration via `.env` files using `vlucas/phpdotenv`.

#### 5. Leveraging Modern PHP (v8.2+)
Refactor old PHP logic to use modern constructs:
- **Constructor Property Promotion** and **Typed Properties**.
- **Readonly Classes** for immutable service/data classes.
- **Strict Types Declaration**: Add `declare(strict_types=1);` to all class files.

#### 6. Multi-Page Application (MPA) Approach in a Single Repository
When organizing a project as a Multi-Page Application within a single repository, adhere to the following guidelines:
- **Centralized Routing**: Use the Front Controller (`public/index.php`) to handle all page requests. Route each request to its respective controller and view, ensuring each page load is fully processed on the server side.
- **Shared Layouts & Partials**: Avoid duplicating HTML (headers, footers, navigation). Create a `src/Views/layouts/` directory for base templates and a `src/Views/partials/` directory for reusable UI components. Controllers should inject page-specific content into the base layout.
- **Asset Management**: Store all static assets (CSS, JS, images) in the `public/` directory. Use cache-busting techniques (e.g., appending file modification time `?v=123`) when linking assets in the views.
- **State Management**: Use server-side sessions securely for user authentication, flash messages, and tracking state across full page reloads.

### Trigger Conditions
Active whenever the user requests to:
- Modernize a legacy PHP project or spaghetti PHP script.
- Design an MVC architecture or introduce a clean routing pattern in plain PHP.
- Implement object-oriented programming (OOP), Composer namespaces (PSR-4), or clean up database access via PDO in a PHP application.

### Hard Guardrails (Declarative Invariants)
- **Unified Front Controller Routing Invariant**: All incoming HTTP requests MUST route through a single entry point (`public/index.php`), prohibiting direct access to raw spaghetti script endpoints in the webroot.
- **Mandatory Prepared Statements & PDO Invariant**: All database operations in Models MUST strictly use PDO prepared statements with parameterized binding; raw SQL concatenation and legacy `mysql_*`/`mysqli` functions are banned.
- **Strict MVC Layer Separation**: Controllers MUST NEVER echo HTML markup directly, and Views MUST NEVER execute raw database queries or direct `$_SESSION` mutations.
- **Modern Strict Types & Immutable Classes**: All modern PHP classes MUST declare `declare(strict_types=1);` at file top, utilizing typed properties and constructor promotion.

### Non-Functional Requirements (NFR)
- **Routing Dispatch Overhead**: Front Controller routing resolution $\le 15\text{ms}$.
- **Zero OWASP Vulnerabilities**: 0 SQL injection or reflected XSS vulnerabilities across all controllers/views.
- **Autoloading Standard**: 100% PSR-4 namespace adherence via Composer.

### Sovereign Execution, Token Efficiency & Invariants
| Dimension | Sovereign Mandate & Deterministic Contract |
| :--- | :--- |
| **Frontier Model Cascade** | Medium / High (`Gemini 4 Neon`, `Gemini 4 Hydrogen`, `Gemini 4 Argon`, `GPT-5.6 Sol Medium`, `Claude Sonnet 5.5 High`, `Grok 4.7 High Fast`) |
| **Availability Fallback** | `Gemini 4 (Carbon/Hydrogen/Neon/Argon/Pro)` -> `Gemini 3.8 Flash`; `Claude Opus 5.5` -> `Claude Opus 4.6` (Zero unhandled missing-model errors) |
| **KV-Cache & Token Protocol** | Pin static instructions & schemas at prompt prefix (`kv-cache-prefix-optimizer`); pass surgical `CONTEXT_MAP.md` slices (<250 tokens/call) during Swarm Fan-Out |
| **SaaT CLI & MCP Dispatch** | CLI: `vibes skill exec mvc-expert <audit\|eval\|verify\|generate\|blueprint>` / MCP: `vibes_skill_dispatch`, `vibes_ast_query`, `vibes_compile_cache`, `vibes_optimize_budget`, `vibes_verify_gate` |
| **NFR & Anti-Slop Invariants** | P99 API Gateway Latency < 85ms, OpenAPI 3.1 / TypeSpec strict schema parity, RFC 9457 Problem Details error contracts, Idempotency-Key enforcement; 100% complete zero-placeholder output verified via `node scripts/check-anti-slop.js --strict` |

---


---

---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `mvc-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
