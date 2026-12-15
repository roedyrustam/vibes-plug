/**
 * Frontend & UI/UX Guardrails
 * Domain-scoped deterministic AST/Regex guardrails (40 skills).
 */
export const FRONTEND_GUARD_RULES = Object.freeze({
  'senior-frontend': [
    {
      id: 'REACT19_NO_FETCH_IN_USEEFFECT',
      severity: 'WARN',
      name: 'Client-Side Fetch Inside useEffect',
      regex: /useEffect\s*\(\s*(?:async\s*)?\(\s*\)\s*=>\s*\{[\s\S]{0,240}?\b(?:fetch|axios\.(?:get|post))\s*\(/m,
      remediation: 'Use React 19 Server Components, use(promise) with <Suspense>, or TanStack Query v5 (useQuery/useSuspenseQuery) instead of manual fetch inside useEffect.'
    },
    {
      id: 'REACT19_MANUAL_MEMO_OVERUSE',
      severity: 'INFO',
      name: 'Manual useMemo / useCallback Under React 19 Compiler',
      regex: /\b(?:useMemo|useCallback)\s*\(/,
      remediation: 'Rely on the React 19 Compiler for automatic memoization unless profiling proves manual stabilization is required.'
    }
  ],
  'nextjs-app-router-expert': [
    {
      id: 'NEXT15_SYNC_PARAMS_ACCESS',
      severity: 'ERROR',
      name: 'Synchronous params / searchParams Access in Next.js 16',
      regex: /export\s+default\s+function\s+\w+\s*\(\s*\{\s*(?:params|searchParams)\s*\}/,
      remediation: 'In Next.js 16+, params and searchParams are Promises. Mark the component async and await params/searchParams before accessing properties.'
    },
    {
      id: 'NEXT15_MISSING_USE_SERVER_DIRECTIVE',
      severity: 'WARN',
      name: 'Server Action Missing Explicit Input Validation',
      regex: /['"]use server['"][\s\S]{0,300}?export\s+async\s+function\s+\w+\s*\([^)]*\)\s*\{(?![\s\S]{0,250}?\b(?:safeParse|parse|validate|z\.))/m,
      remediation: 'Validate all Server Action payloads using Zod (.safeParse) before executing mutations.'
    }
  ],
  'tailwind-expert': [
    {
      id: 'TAILWIND_V4_LEGACY_DIRECTIVES',
      severity: 'ERROR',
      name: 'Legacy Tailwind v3 @tailwind Directives',
      regex: /@tailwind\s+(?:base|components|utilities)\s*;/,
      remediation: 'Upgrade to Tailwind CSS v4 CSS-first syntax: replace @tailwind directives with @import "tailwindcss"; and configure tokens inside @theme { ... }.'
    },
    {
      id: 'TAILWIND_OUTLINE_NONE_WITHOUT_FOCUS_VISIBLE',
      severity: 'WARN',
      name: 'Tailwind outline-none / focus:outline-none Without focus-visible:ring Replacement',
      regex: /(?:class|className)\s*=\s*["'][^"']*\b(?:focus:)?outline-none\b(?![\s\S]{0,120}?\bfocus-visible:ring-)/,
      remediation: 'Never suppress keyboard focus outline with outline-none alone; pair it with explicit focus-visible:ring-2 focus-visible:ring-offset-2.'
    }
  ],
  'vue-frontend-expert': [
    {
      id: 'VUE3_LEGACY_OPTIONS_OR_VUEX',
      severity: 'WARN',
      name: 'Legacy Vue Options API or Vuex Store',
      regex: /\b(?:createStore\s*\(\s*\{[\s\S]{0,120}?mutations\s*:|export\s+default\s+\{\s*data\s*\(\s*\)\s*\{)/m,
      remediation: 'Use Vue 3 <script setup lang="ts">, Composition API (ref/computed/defineModel), and Pinia setup stores (defineStore).'
    },
    {
      id: 'VUE3_MUTATING_PROPS_DIRECTLY',
      severity: 'ERROR',
      name: 'Direct Mutation of Component Props in Vue 3',
      regex: /\bprops\.\w+\s*=\s*[^;=]/,
      remediation: 'Never mutate props directly in Vue 3. Use defineModel() for two-way binding or emit updates with defineEmits().'
    }
  ],
  'svelte-sveltekit-expert': [
    {
      id: 'SVELTE5_LEGACY_LET_REACTIVITY',
      severity: 'WARN',
      name: 'Legacy Svelte 4 Reactive Syntax (export let / $:)',
      regex: /^\s*(?:export\s+let\s+\w+|\$:\s+\w+\s*=)/m,
      remediation: 'Migrate to Svelte 5 Runes: use $state(), $derived(), $effect(), and let { ... } = $props().'
    },
    {
      id: 'SVELTE5_EFFECT_SYNCING_PROPS_ANTI_PATTERN',
      severity: 'WARN',
      name: 'Svelte 5 $effect Syncing Props to Local State Anti-Pattern',
      regex: /\$effect\s*\(\s*\(\s*\)\s*=>\s*\{[\s\S]{0,120}?\b\w+\s*=\s*(?:\[\s*\.\.\.\s*data\.|data\.)/m,
      remediation: 'Do not synchronize incoming props to local state inside $effect; derive combined state using $derived() or track pending mutations in an isolated state.'
    }
  ],
  'reactive-sync-engine-expert': [
    {
      id: 'SYNC_CLIENT_DEFINED_SHAPE_WHERE',
      severity: 'WARN',
      name: 'Client-Defined Electric Shape where Clause',
      regex: /\bShapeStream\s*\(\s*\{[\s\S]{0,400}?\bwhere\s*:/,
      remediation: 'Clients must not choose shape filters. Route ShapeStream through an authorizing proxy that injects table/where/columns server-side from the authenticated tenant.'
    },
    {
      id: 'SYNC_MUTATION_WITHOUT_IDEMPOTENCY',
      severity: 'WARN',
      name: 'Offline-Replayable Mutation Without Idempotency Key',
      regex: /\bfetch\s*\([^)]*,\s*\{\s*method:\s*['"](?:POST|PUT|PATCH)['"](?![\s\S]{0,400}?[Ii]dempotency-[Kk]ey)/,
      remediation: 'Queued offline mutations are retried. Send an Idempotency-Key header and dedupe server-side; reconcile optimistic state via the returned txid.'
    }
  ],
  'micro-frontend-architect': [
    {
      id: 'MFE_SHARED_REACT_WITHOUT_SINGLETON',
      severity: 'ERROR',
      name: 'Module Federation Shared React Without singleton: true',
      regex: /shared\s*:\s*\{[\s\S]{0,200}?['"]?react['"]?\s*:\s*\{(?![^}]*\bsingleton\s*:\s*true)/,
      remediation: 'Configure shared: { react: { singleton: true }, "react-dom": { singleton: true } } in Module Federation to prevent multiple React instances.'
    }
  ],
  'spa-orchestrator': [
    {
      id: 'SPA_TOKEN_IN_LOCALSTORAGE',
      severity: 'WARN',
      name: 'Sensitive Access/Refresh Token Stored in localStorage',
      regex: /localStorage\.setItem\s*\(\s*['"][^'"]*(?:token|jwt|session)['"]/i,
      remediation: 'Store session and refresh tokens in HttpOnly, Secure, SameSite=Lax/Strict cookies or BFF session stores instead of XSS-accessible localStorage.'
    }
  ],
  'state-management-expert': [
    {
      id: 'STATE_UNSELECTED_ZUSTAND_HOOK_CALL',
      severity: 'WARN',
      name: 'Zustand Store Hook Invoked Without Atomic Selector Function',
      regex: /\bconst\s+\{[^}]+\}\s*=\s*use(?:App|Ui|Auth|Cart|Workspace)\w*Store\s*\(\s*\)/,
      remediation: 'Select atomic slices with useStore((s) => s.field) or useShallow() instead of destructuring useStore() with no selector.'
    },
    {
      id: 'STATE_SERVER_QUERY_COPIED_TO_STORE',
      severity: 'WARN',
      name: 'Server Query Data Mirrored Into Client Store Inside useEffect',
      regex: /useEffect\s*\(\s*\(\s*\)\s*=>\s*\{[\s\S]{0,140}?\bset\w*Store\b[\s\S]{0,80}?\}\s*,\s*\[\s*data\s*\]\s*\)/,
      remediation: 'Do not mirror TanStack Query server data into Zustand/Redux inside useEffect; let TanStack Query own server cache.'
    }
  ],
  'tanstack-query-expert': [
    {
      id: 'TANSTACK_QUERY_USEEFFECT_FETCH',
      severity: 'WARN',
      name: 'Raw fetch() Inside useEffect Instead of TanStack useQuery',
      regex: /useEffect\s*\(\s*\(\s*\)\s*=>\s*\{[\s\S]{0,200}?\bfetch\s*\(/,
      remediation: 'Replace useEffect + fetch() with TanStack Query useQuery() or useSuspenseQuery() using queryOptions().'
    },
    {
      id: 'TANSTACK_MUTATION_MISSING_CANCEL_QUERIES',
      severity: 'WARN',
      name: 'Optimistic setQueryData in onMutate Without Prior cancelQueries',
      regex: /onMutate\s*:\s*async\s*\([^)]*\)\s*=>\s*\{(?![\s\S]{0,180}?cancelQueries)[\s\S]{0,180}?setQueryData\s*\(/,
      remediation: 'Always await queryClient.cancelQueries({ queryKey }) in onMutate before calling setQueryData() so in-flight refetches do not overwrite optimistic state.'
    }
  ],
  'form-validation-expert': [
    {
      id: 'FORM_SUBMIT_BUTTON_MISSING_DISABLED_GUARD',
      severity: 'WARN',
      name: 'Form Submit Button Without disabled={isSubmitting || isPending} Lock',
      regex: /<button\s+type=["']submit["'](?![^>]*\bdisabled\s*=)[^>]*>/,
      remediation: 'Bind disabled={isSubmitting || isPending} on <button type="submit"> to prevent double-submission race conditions.'
    },
    {
      id: 'FORM_VAGUE_ERROR_MESSAGE_LITERAL',
      severity: 'WARN',
      name: 'Generic Non-Actionable Validation Error Message',
      regex: /\b(?:message|error)\s*:\s*['"](?:Invalid input|Invalid field|Error|Input salah)['"]/i,
      remediation: 'Provide specific, actionable field validation messages explaining what failed and how to fix it.'
    }
  ],
  'pwa-offline-first-expert': [
    {
      id: 'PWA_SW_CACHING_NON_GET_MUTATION',
      severity: 'ERROR',
      name: 'Service Worker cache.put() Executed Without GET Method Guard',
      regex: /self\.addEventListener\s*\(\s*['"]fetch['"][\s\S]{0,260}?cache\.put\s*\((?![\s\S]{0,260}?request\.method)/,
      remediation: 'Guard Service Worker fetch caching with if (request.method !== "GET") return; and route offline mutations through an idempotent Background Sync outbox.'
    },
    {
      id: 'PWA_UNPARAMETERIZED_SYNC_GRAPHQL_STRING',
      severity: 'ERROR',
      name: 'Unsanitized Document Interpolated Directly Into Offline Sync GraphQL Mutation',
      regex: /query\s*:\s*`mutation\s*\{[^`]*\$\{JSON\.stringify\(/,
      remediation: 'Pass offline sync documents via parameterized GraphQL variables ({ query, variables: { input: doc } }) instead of string interpolation.'
    }
  ],
  'tauri-expert': [
    {
      id: 'TAURI_WILDCARD_PERMISSION_GRANT',
      severity: 'ERROR',
      name: 'Unconditional PermissionState::Granted Returned in Tauri on_permission_request',
      regex: /\.on_permission_request\s*\(\s*\|[^|]*\|[\s\S]{0,140}?PermissionState::Granted\s*\}\s*\)(?![\s\S]{0,40}?Denied)/,
      remediation: 'Match request.permission() against an explicit least-privilege allowlist and return PermissionState::Denied by default.'
    },
    {
      id: 'TAURI_CAPABILITY_DANGEROUS_SHELL_EXECUTE',
      severity: 'ERROR',
      name: 'Unscoped shell:allow-execute or fs:allow-all Permission in Tauri Capability',
      regex: /"(?:shell:allow-execute|fs:allow-all)"/,
      remediation: 'Replace broad shell:allow-execute or fs:allow-all capabilities with scoped Rust #[tauri::command] handlers and canonicalized app_data_dir paths.'
    }
  ],
  'mobile-expo-expert': [
    {
      id: 'EXPO_PLAINTEXT_ASYNC_STORAGE_TOKEN',
      severity: 'ERROR',
      name: 'Sensitive Auth/Refresh Token Stored in Unencrypted AsyncStorage',
      regex: /AsyncStorage\.setItem\s*\(\s*['"][^'"]*(?:token|jwt|secret|password)['"]/i,
      remediation: 'Store tokens and secrets in hardware-backed expo-secure-store (SecureStore.setItemAsync with WHEN_UNLOCKED_THIS_DEVICE_ONLY) instead of plaintext AsyncStorage.'
    },
    {
      id: 'EXPO_SCROLLVIEW_ARRAY_MAP_ANTI_PATTERN',
      severity: 'WARN',
      name: 'Dynamic Array .map() Rendered Directly Inside React Native <ScrollView>',
      regex: /<ScrollView[^>]*>[\s\S]{0,240}?\.map\s*\(/,
      remediation: 'Replace <ScrollView>{items.map(...)}</ScrollView> with virtualized <FlashList estimatedItemSize={...} /> or <FlatList />.'
    }
  ],
  'flutter-dart-expert': [
    {
      id: 'FLUTTER_DOUBLE_USED_FOR_CURRENCY',
      severity: 'WARN',
      name: 'IEEE-754 double Field Used for Monetary Price/Amount in Dart Model',
      regex: /\brequired\s+double\s+(?:price|amount|balance|total)\b/,
      remediation: 'Represent monetary amounts in Dart models as integer minor units (required int priceCents / amountIdr) to avoid floating-point rounding drift.'
    },
    {
      id: 'FLUTTER_LISTVIEW_CHILDREN_MAP_EAGER',
      severity: 'WARN',
      name: 'Eager ListView(children: items.map().toList()) Instantiating All Offscreen Widgets',
      regex: /\bListView\s*\(\s*children\s*:\s*\w+\.map\s*\(/,
      remediation: 'Use lazy ListView.builder(itemCount: items.length, itemBuilder: ...) or SliverList.builder for dynamic collections.'
    }
  ],
  'web-3d-graphics-expert': [
    {
      id: 'WEB3D_ALLOCATION_INSIDE_RENDER_LOOP',
      severity: 'ERROR',
      name: 'Heap Allocation (new THREE.Vector3 / Matrix4 / Color) Inside Animation Loop',
      regex: /(?:setAnimationLoop|useFrame|runRenderLoop)\s*\(\s*\([^)]*\)\s*=>\s*\{[\s\S]{0,320}?\bnew\s+(?:THREE\.)?(?:Vector[234]|Matrix[34]|Quaternion|Color)\s*\(/,
      remediation: 'Pre-allocate scratch Vector3/Matrix4/Quaternion/Color instances outside setAnimationLoop / useFrame and mutate them with .set() / .copy().'
    },
    {
      id: 'WEB3D_UNCLAMPED_DEVICE_PIXEL_RATIO',
      severity: 'WARN',
      name: 'Unclamped window.devicePixelRatio Passed Directly to setPixelRatio()',
      regex: /\.setPixelRatio\s*\(\s*window\.devicePixelRatio\s*\)/,
      remediation: 'Clamp devicePixelRatio with renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)) to prevent GPU fill-rate collapse on 3x/4x mobile screens.'
    }
  ],
  'astro-framework-expert': [
    {
      id: 'ASTRO_CLIENT_LOAD_OVERUSE',
      severity: 'WARN',
      name: 'Overuse of client:load on Static Content Islands',
      regex: /<[A-Z]\w+[^>]*\bclient:load\b(?![\s\S]{0,150}?\b(?:Menu|Nav|Auth|Modal|Cart|Drawer)\b)/,
      remediation: 'Default to zero JavaScript. Prefer client:visible or client:idle for below-the-fold or non-critical interactive islands instead of eager client:load.'
    },
    {
      id: 'ASTRO_CONTENT_COLLECTION_MISSING_ZOD_SCHEMA',
      severity: 'ERROR',
      name: 'Astro Content Collection Defined Without Strict Zod Schema',
      regex: /defineCollection\s*\(\s*\{[\s\S]{0,200}?(?![\s\S]{0,150}?\bschema\s*:\s*z\.)[\s\S]{0,200}?\}\s*\)/,
      remediation: 'Every Astro content collection must declare a strict Zod schema (schema: z.object({ ... })) for type-safe frontmatter validation.'
    }
  ],
  'glsl-shader-expert': [
    {
      id: 'SHADER_DIVERGENT_BRANCH_IN_FRAGMENT',
      severity: 'WARN',
      name: 'Divergent if/else Branch Inside Fragment Shader Calculation',
      regex: /(?:gl_FragColor|fragColor|outputColor)[\s\S]{0,100}?if\s*\([^)]+\)\s*\{[\s\S]{0,80}?\}\s*else/m,
      remediation: 'Avoid divergent if/else branches on GPU warps. Use branchless step(), smoothstep(), mix(), or WGSL select() for constant execution time.'
    },
    {
      id: 'WGSL_UNALIGNED_STORAGE_STRUCT',
      severity: 'ERROR',
      name: 'WGSL Struct Missing Required 16-Byte Padding / Vector Alignment',
      regex: /struct\s+\w+\s*\{[\s\S]{0,200}?\bvec3<f32>[\s\S]{0,100}?(?!\b(?:pad\d*|align\(16\)|vec4<f32>))\}/,
      remediation: 'In WebGPU WGSL, struct members matching vec3<f32> have 16-byte alignment requirements. Add an explicit scalar f32 pad field or use vec4<f32>.'
    }
  ],
  'webxr-ar-vr-expert': [
    {
      id: 'WEBXR_HIT_TEST_SPAWN_WITHOUT_RESULT_CHECK',
      severity: 'ERROR',
      name: 'WebXR Object Spawned Without Hit-Test Verification',
      regex: /onHitTestResultObservable\.add\s*\(\s*\([^)]*\)\s*=>\s*\{[\s\S]{0,200}?(?![\s\S]{0,100}?\b(?:results\.length\s*>\s*0|results\[0\]))\bCreate(?:Box|Sphere|Mesh)\b/m,
      remediation: 'Always verify results.length > 0 and decompose the transform matrix before spawning AR objects at hit-test coordinates.'
    },
    {
      id: 'WEBXR_MISSING_FOVEATION_ON_MOBILE_XR',
      severity: 'WARN',
      name: 'WebXR Mobile Experience Missing Fixed Foveated Rendering (FFR)',
      regex: /createDefaultXRExperienceAsync\s*\([\s\S]{0,350}?\)(?![\s\S]{0,300}?\bFOVEATION\b)/m,
      remediation: 'Enable WebXRFeatureName.FOVEATION (level 1-3) on mobile headsets like Meta Quest to prevent GPU thermal throttling and frame drops.'
    }
  ],
  'design-system-architect': [
    {
      id: 'DESIGN_SYSTEM_DIV_AS_BUTTON',
      severity: 'ERROR',
      name: 'Generic <div> Used as Clickable Button Primitives',
      regex: /<div\s+[^>]*onClick\s*=\s*\{[^}]+\}[^>]*className\s*=\s*['"][^'"]*btn/i,
      remediation: 'Use semantic <button> or headless primitives (Base UI, Radix) instead of <div onClick> to guarantee keyboard focus, aria-disabled, and accessibility.'
    },
    {
      id: 'DESIGN_SYSTEM_VIEWPORT_MEDIA_IN_COMPONENT',
      severity: 'WARN',
      name: 'Viewport @media Query Used for Component-Internal Styling',
      regex: /@media\s*\(\s*min-width\s*:\s*\d+px\s*\)[\s\S]{0,100}?\.card/,
      remediation: 'Use Container Queries (@container / @md:) instead of viewport @media queries for component-internal responsive layouts.'
    }
  ],
  'ui-ux-pro-max': [
    {
      id: 'UI_UX_MULTIPLE_PRIMARY_BUTTONS',
      severity: 'WARN',
      name: 'Multiple Primary CTA Buttons in Single Viewport View',
      regex: /<Button[^>]+variant=['"]primary['"][^>]*>[\s\S]{0,150}?<\/Button>[\s\S]{0,150}?<Button[^>]+variant=['"]primary['"][^>]*>/,
      remediation: 'Limit to at most ONE Primary CTA button per view to prevent cognitive choice paralysis; secondary actions should use outline or tonal variants.'
    },
    {
      id: 'UI_UX_METRIC_WITHOUT_TABULAR_NUMS',
      severity: 'WARN',
      name: 'Large Numeric KPI / Metric Display Missing tabular-nums',
      regex: /<div\s+className=['"][^'"]*text-[2345]xl[^'"]*font-bold[^'"]*['"]>\s*\{?\s*(?:price|amount|balance|latency|count|metric)\b(?![\s\S]{0,60}?tabular-nums)/,
      remediation: 'Declare tabular-nums on large metric displays and financial figures to prevent layout shift during state changes.'
    }
  ],
  'browser-extension-mv3-pro': [
    {
      id: 'MV3_REMOTE_SCRIPT_OR_EVAL_USAGE',
      severity: 'ERROR',
      name: 'Dynamic Script Evaluation or Remote CDN Script in Manifest V3',
      regex: /\beval\s*\(|new\s+Function\s*\(|https:\/\/(?:cdn|unpkg|cdnjs)\.com/i,
      remediation: 'Manifest V3 strictly prohibits dynamic code execution (eval, new Function) and external CDN scripts. Bundle all dependencies locally.'
    },
    {
      id: 'MV3_ASYNC_MESSAGE_MISSING_RETURN_TRUE',
      severity: 'WARN',
      name: 'Asynchronous Chrome Message Listener Missing "return true;"',
      regex: /chrome\.runtime\.onMessage\.addListener\s*\(\s*(?:async\s*)?\([^)]*\)\s*=>\s*\{[\s\S]{0,300}?sendResponse\s*\([^)]*\);(?![\s\S]{0,100}?return\s+true\b)/,
      remediation: 'Return true from chrome.runtime.onMessage listeners when handling responses asynchronously to keep the message channel open.'
    }
  ],
  'blockchain-web3-expert': [
    {
      id: 'WEB3_FLOAT_TOKEN_ARITHMETIC',
      severity: 'ERROR',
      name: 'Floating Point Number Used for ERC-20 Token Minor Unit Calculation',
      regex: /(?:parseFloat|Number)\s*\(\s*(?:balance|tokenAmount|allowance)\s*\)\s*(?:\*|\/)\s*10\s*\*\*\s*18/,
      remediation: 'Do not use floating-point Number/parseFloat for ERC-20 token arithmetic; use parseUnits(amount, 18) and native BigInt calculations.'
    },
    {
      id: 'WEB3_BROADCAST_WITHOUT_SIMULATION',
      severity: 'WARN',
      name: 'Contract Mutation Dispatched Directly Without Pre-Flight Simulation',
      regex: /const\s+handleTransfer\s*=\s*\(\s*\)\s*=>\s*\{[\s\S]{0,100}?writeContract\s*\(\s*\{(?![\s\S]{0,250}?\b(?:simulateContract|useSimulateContract)\b)/,
      remediation: 'Simulate state-changing smart contract transactions (via publicClient.simulateContract or useSimulateContract) before prompting wallet signatures.'
    }
  ],
  'angular-expert': [
    {
      id: 'ANGULAR_LEGACY_NGMODULE_DECLARATION',
      severity: 'ERROR',
      name: 'Legacy NgModule Declaration Used Instead of Standalone Component',
      regex: /@NgModule\s*\(\s*\{/,
      remediation: 'Angular 22+ mandates standalone components (standalone: true); legacy @NgModule declarations are prohibited.'
    },
    {
      id: 'ANGULAR_MISSING_ONPUSH_CHANGE_DETECTION',
      severity: 'WARN',
      name: 'Angular Component Missing ChangeDetectionStrategy.OnPush Declaration',
      regex: /@Component\s*\(\s*\{(?![\s\S]{0,300}?\bChangeDetectionStrategy\.OnPush\b)[\s\S]{0,300}?\bselector\s*:/,
      remediation: 'Always specify changeDetection: ChangeDetectionStrategy.OnPush in Angular components for deterministic signal-driven change detection.'
    }
  ],
  'desktop-electron-expert': [
    {
      id: 'ELECTRON_DISABLED_CONTEXT_ISOLATION',
      severity: 'ERROR',
      name: 'Disabled Context Isolation in Electron WebPreferences',
      regex: /contextIsolation\s*:\s*false/,
      remediation: 'Never disable context isolation in Electron; contextIsolation: true is mandatory to protect against remote code execution.'
    },
    {
      id: 'ELECTRON_ENABLED_NODE_INTEGRATION',
      severity: 'ERROR',
      name: 'Enabled Node Integration in Electron Renderer Process',
      regex: /nodeIntegration\s*:\s*true/,
      remediation: 'Never enable nodeIntegration in Electron renderer processes; communicate securely with main processes exclusively via contextBridge preload scripts.'
    }
  ],
  'global-a11y-i18n-expert': [
    {
      id: 'GLOBAL_A11Y_IMAGE_MISSING_ALT',
      severity: 'ERROR',
      name: 'Image Tag Missing Alt Accessibility Attribute',
      regex: /<img\s+(?![\s\S]{0,100}?\balt\s*=)[^>]*>/i,
      remediation: 'Every <img> element must declare an explicit alt attribute (alt="..." or alt="" for decorative images) per WCAG 2.2 SC 1.1.1.'
    },
    {
      id: 'GLOBAL_I18N_HARDCODED_DIRECTIONAL_CSS',
      severity: 'WARN',
      name: 'Hardcoded Physical Directional Property in Inline Component Styles',
      regex: /style\s*=\s*\{\s*\{[\s\S]{0,60}?\b(?:marginLeft|marginRight|paddingLeft|paddingRight)\s*:/,
      remediation: 'Use CSS logical properties (marginInlineStart, marginInlineEnd, paddingInlineStart) instead of directional left/right properties to support RTL locales.'
    }
  ],
  'htmx-hypermedia-expert': [
    {
      id: 'HTMX_STATE_MUTATION_MISSING_CSRF',
      severity: 'ERROR',
      name: 'State-Mutating HTMX Request Missing CSRF Token Header or Field',
      regex: /<(?:form|button|div)[^>]*\bhx-(?:post|put|delete|patch)\s*=\s*['"][^'"]+['"](?![\s\S]{0,150}?\b(?:hx-headers|csrf|xsrf)\b)/i,
      remediation: 'State-mutating HTMX requests (hx-post, hx-put, hx-delete) must include CSRF tokens via hx-headers or form inputs.'
    },
    {
      id: 'HTMX_UNESCAPED_USER_STRING_INTERPOLATION',
      severity: 'ERROR',
      name: 'Raw Variable Directly Interpolated Into Server-Rendered HTMLResponse',
      regex: /return\s+HTMLResponse\s*\(\s*content\s*=\s*f?["'][^"']*<\w+>[^<]*\{[a-zA-Z0-9_.]+\}[^<]*<\/\w+>/,
      remediation: 'Do not interpolate raw variables into HTMLResponse strings; escape strings via html.escape or use template engines (Jinja/html/template) to prevent XSS.'
    }
  ],
  'performance-web-vitals': [
    {
      id: 'PERF_VITALS_LAZY_LOADED_HERO_IMAGE',
      severity: 'ERROR',
      name: 'Primary Hero / Above-The-Fold LCP Image Configured with loading="lazy"',
      regex: /<Image\s+[^>]*\b(?:hero|banner|lcp)[^>]*\bloading\s*=\s*['"]lazy['"]/i,
      remediation: 'Do not lazy-load the primary hero/LCP image (loading="lazy"); set priority={true} to eliminate LCP delay.'
    },
    {
      id: 'PERF_VITALS_UNSIZED_IMAGE_LAYOUT_SHIFT',
      severity: 'WARN',
      name: 'HTML <img> Element Missing Width/Height Attributes Causing CLS',
      regex: /<img\s+(?![\s\S]{0,100}?\b(?:width|height|aspect-ratio)\b)[^>]*src\s*=/i,
      remediation: 'Declare explicit width and height attributes (or CSS aspect-ratio) on <img> tags to prevent Cumulative Layout Shift (CLS).'
    }
  ],
  'rich-text-editor-expert': [
    {
      id: 'RICH_TEXT_UNSANITIZED_DANGEROUSLY_SET_INNER_HTML',
      severity: 'ERROR',
      name: 'Rich Text Rendered via dangerouslySetInnerHTML Without DOMPurify',
      regex: /dangerouslySetInnerHTML\s*=\s*\{\s*\{\s*__html\s*:\s*(?![\s\S]{0,80}?\b(?:DOMPurify\.sanitize|sanitizeHtml)\b)[a-zA-Z0-9_.]+\s*\}\s*\}/,
      remediation: 'Sanitize editor HTML output using DOMPurify.sanitize() before passing it to dangerouslySetInnerHTML to prevent XSS.'
    },
    {
      id: 'RICH_TEXT_BASE64_IMAGE_STORAGE',
      severity: 'ERROR',
      name: 'Editor Configured to Allow Inlined Base64 Image Storage',
      regex: /Image\.configure\s*\(\s*\{[\s\S]{0,60}?\ballowBase64\s*:\s*true/,
      remediation: 'Do not allow base64 images in rich text content (allowBase64: false); upload images to S3/R2 and store HTTPS URLs.'
    }
  ],
  'apple-ecosystem-expert': [
    {
      id: 'APPLE_SUB_44PT_INTERACTIVE_TARGET',
      severity: 'WARN',
      name: 'Interactive Touch Target Hitbox Smaller Than Apple HIG 44x44pt',
      regex: /<button[^>]*style\s*=\s*\{\{\s*(?:height|width)\s*:\s*(?:['"]?(?:[123]\d|4[0-3])px['"]?)\b[^}]*\}\}/,
      remediation: 'Interactive controls on iOS/iPadOS must enforce a minimum hitbox floor of 44x44pt (min-height: 44px; min-width: 44px).'
    },
    {
      id: 'APPLE_FIXED_100VH_FULLSCREEN_SHELL',
      severity: 'WARN',
      name: 'Static 100vh Used on iOS Shell Layout Instead of Dynamic 100dvh',
      regex: /(?:className\s*=\s*['"][^'"]*?\bh-screen\b[^'"]*?ios|style\s*=\s*\{\{\s*height\s*:\s*['"]100vh['"])/,
      remediation: 'Use dynamic viewport units (100dvh / h-dvh) for fullscreen iOS mobile shells to prevent clipping behind Safari URL bars.'
    }
  ],
  'ephemeral-generative-ui-architect': [
    {
      id: 'GEN_UI_UNVALIDATED_LLM_PAYLOAD_HYDRATION',
      severity: 'WARN',
      name: 'Unvalidated LLM Tool Arguments Directly Hydrated Into Generative UI',
      regex: /<[A-Z]\w+Card\s+\{\.\.\.(?:toolCall|args|toolInvocation)\.args\}\s*\/>(?![\s\S]{0,150}?\b(?:schema|parse|zod)\b)/,
      remediation: 'Validate and sanitize all LLM tool arguments through strict Zod schemas before hydrating client generative UI components.'
    },
    {
      id: 'GEN_UI_PROHIBITED_NEON_GLOW_SLOP',
      severity: 'WARN',
      name: 'Prohibited AI-Slop Neon Glow Orbs or Purple Gradients on Card',
      regex: /(?:blur-2xl|blur-3xl)\s+bg-(?:purple|indigo|fuchsia)-500\/(?:30|40|50|60)\s+rounded-full/,
      remediation: 'Eliminate AI-slop floating blurry neon glow orbs; adhere to sovereign UI craft with crisp 1px borders and neutral surfaces.'
    }
  ],
  'hig': [
    {
      id: 'HIG_MULTIPLE_FILLED_PRIMARY_BUTTONS',
      severity: 'WARN',
      name: 'Multiple Prominent Filled Primary Action Buttons on Same View',
      regex: /<Button[^>]*variant\s*=\s*['"](?:default|primary)['"][^>]*>[\s\S]{0,150}?<Button[^>]*variant\s*=\s*['"](?:default|primary)['"]/i,
      remediation: 'Enforce the Single Primary Action rule: exactly one prominent filled CTA button per view; use tinted or gray for secondary actions.'
    },
    {
      id: 'HIG_MISSING_TABULAR_NUMS_ON_METRIC',
      severity: 'WARN',
      name: 'Financial Price or Counter Display Missing Tabular Numerals',
      regex: /<(?:span|div|p)[^>]*class(?:Name)?\s*=\s*['"][^'"]*?(?:font-bold|font-semibold)[^'"]*?['"][^>]*>[\s\S]{0,50}?(?:\$|Rp|€|USD|IDR)\s*\{[\s\S]{0,80}?(?!tabular-nums)/,
      remediation: 'Enforce font-variant-numeric: tabular-nums (or tabular-nums utility) on all numerical prices, metrics, and timers to avoid layout jitter.'
    }
  ],
  'modern-css-native-expert': [
    {
      id: 'MODERN_CSS_POPPER_JS_DEPENDENCY',
      severity: 'WARN',
      name: 'Legacy JS Positioning Library Imported Instead of CSS Anchor Positioning',
      regex: /(?:import\s+.*from\s+['"]@popperjs\/core['"]|import\s+.*from\s+['"]@floating-ui\/dom['"])/,
      remediation: 'Replace third-party JavaScript positioning libraries with native CSS Anchor Positioning (anchor-name, position-anchor, position-try-fallbacks).'
    },
    {
      id: 'MODERN_CSS_MISSING_STARTING_STYLE_ON_DISCRETE',
      severity: 'WARN',
      name: 'Allow-Discrete Transition Missing @starting-style Entry Definition',
      regex: /transition\s*:[^;]*allow-discrete(?![\s\S]{0,350}?@starting-style)/,
      remediation: 'When animating discrete top-layer elements (dialog, popover) with allow-discrete, always define a corresponding @starting-style block for entry transitions.'
    }
  ],
  'mpa-orchestrator': [
    {
      id: 'MPA_OVERUSED_CLIENT_LOAD_ISLANDS',
      severity: 'WARN',
      name: 'Non-Critical Component Hydrated With client:load Instead of client:idle/visible',
      regex: /<[A-Z]\w+[^>]*\bclient:load\b(?![\s\S]{0,80}?priority|hero|critical)/,
      remediation: 'Avoid overusing client:load on non-critical islands; prefer client:idle or client:visible to keep initial page hydration lean.'
    },
    {
      id: 'MPA_MONOLITHIC_CLIENT_SPA_ROUTER_IN_MPA',
      severity: 'WARN',
      name: 'Monolithic Client SPA Router Imported Inside Server-Rendered MPA Template',
      regex: /(?:import\s+.*from\s+['"]react-router-dom['"]|import\s+.*from\s+['"]vue-router['"])(?![\s\S]{0,100}?\bspa\b)/i,
      remediation: 'Multi-Page Applications should use server routing and declarative hypermedia (HTMX/Speculation Rules); avoid embedding monolithic SPA routers.'
    }
  ],
  'multimodal-spatial-video-cloner': [
    {
      id: 'VIDEO_CLONER_HARDCODED_EASE_IN_OUT_OVERRIDE',
      severity: 'WARN',
      name: 'Generic easeInOut Timing Used on Cloned Spatial Motion Component',
      regex: /transition\s*:\s*\{\s*ease\s*:\s*['"]easeInOut['"]\s*,\s*duration\s*:\s*\d+(?:\.\d+)?\s*\}/,
      remediation: 'Use physical harmonic spring parameters ({ type: "spring", stiffness, damping, mass }) fitted from video keyframes instead of generic easeInOut transitions.'
    },
    {
      id: 'VIDEO_CLONER_MISSING_REDUCED_MOTION_GUARD',
      severity: 'WARN',
      name: 'Framer Motion Spring Component Missing Accessibility Reduced-Motion Guard',
      regex: /<motion\.[a-z0-9]+\b(?![\s\S]{0,250}?\b(?:useReducedMotion|prefers-reduced-motion|shouldReduceMotion)\b)[\s\S]{0,150}?animate\s*=\s*\{/,
      remediation: 'Wrap motion animations in a reduced-motion check (useReducedMotion()) to respect user accessibility preferences (WCAG 2.2 AA).'
    }
  ],
  'screenshot-to-code-expert': [
    {
      id: 'SCREENSHOT_TO_CODE_LOREM_IPSUM_SLOP',
      severity: 'ERROR',
      name: 'AI Slop Dummy Placeholder Text Generated in Visual Component',
      regex: /\b(?:Lorem\s+ipsum|lorem\s+ipsum|Sample\s+Text|Insert\s+Text\s+Here|placeholder\s+title)\b/i,
      remediation: 'Never output generic placeholder dummy copy in generated UI components; faithfully extract and render the real text and tabular data from the mockup.'
    },
    {
      id: 'SCREENSHOT_TO_CODE_HARDCODED_VIEWPORT_WIDTH',
      severity: 'WARN',
      name: 'Rigid Hardcoded Viewport Width Used Instead of Responsive Container',
      regex: /style\s*=\s*\{\{\s*width\s*:\s*['"](?:1440|1920|1280)px['"]\s*\}\}|class(?:Name)?\s*=\s*['"][^'"]*w-\[(?:1440|1920|1280)px\][^'"]*['"]/,
      remediation: 'Avoid hardcoded pixel desktop container widths; use fluid responsive classes (w-full max-w-7xl mx-auto) and container queries (@container).'
    }
  ],
  'solidjs-expert': [
    {
      id: 'SOLIDJS_PROPS_DESTRUCTURING_REACTIVITY_LOSS',
      severity: 'ERROR',
      name: 'SolidJS Props Destructured Causing Fine-Grained Reactivity Loss',
      regex: /(?:export\s+function|const)\s+\w+\s*=\s*\(\s*\{\s*[\w\s,:]+\}\s*:\s*\w+Props\s*\)/,
      remediation: 'Never destructure props in SolidJS component parameters; use props.propName or splitProps/mergeProps to retain reactive getter proxies.'
    },
    {
      id: 'SOLIDJS_ARRAY_MAP_DOM_RECONCILIATION',
      severity: 'WARN',
      name: 'Native Array.map Used for DOM Rendering Instead of Solid For Primitive',
      regex: /\{\s*\w+\.items\.map\s*\(\s*\([^)]*\)\s*=>/,
      remediation: 'Use SolidJS <For each={...}> or <Index each={...}> control flow primitives instead of array.map() to preserve fine-grained DOM node reconciliation.'
    }
  ],
  'svg-animation-motion-expert': [
    {
      id: 'SVG_ANIMATION_LAYOUT_THRASHING_TOP_LEFT',
      severity: 'ERROR',
      name: 'Layout Geometry Property Animated on Frame Loop Causing Compositor Thrashing',
      regex: /(?:animate|transition|keyframes)\s*:\s*\{[\s\S]{0,80}?\b(?:top|left|marginTop|marginLeft|width|height)\s*:\s*\[?[0-9]/,
      remediation: 'Animate GPU-composited CSS properties (transform: translate3d/scale, opacity) instead of top/left/width/height which trigger browser layout recalculations.'
    },
    {
      id: 'SVG_ANIMATION_MISSING_VIEWBOX',
      severity: 'WARN',
      name: 'Inline Animated SVG Element Missing Responsive viewBox Attribute',
      regex: /<svg\s+(?![^>]*\bviewBox\s*=)[^>]*animate/,
      remediation: 'Always declare a viewBox="0 0 w h" on animated SVG elements to ensure deterministic vector coordinate scaling across viewports.'
    }
  ],
  'visual-ui-auditor': [
    {
      id: 'VISUAL_AUDITOR_GENERIC_NEON_GRADIENT_SLOP',
      severity: 'ERROR',
      name: 'Generic AI Slop Blue-Purple Gradient Used on Visual Component',
      regex: /\bbg-gradient-to-[a-z]+\s+from-(?:blue-600|indigo-500)\s+to-(?:purple-600|purple-500)\b/,
      remediation: 'Ban generic blue-purple AI gradients; use grounded neutral surfaces, crisp 1px borders, and intentional brand accent colors compliant with Anti-Slop Pillar 7.'
    },
    {
      id: 'VISUAL_AUDITOR_SUB_MINIMUM_TOUCH_TARGET',
      severity: 'WARN',
      name: 'Interactive Button with Sub-Minimum Touch Target Violating WCAG 2.2 AA',
      regex: /<button\s+[^>]*class(?:Name)?\s*=\s*['"][^'"]*?\b(?:h-5\s+w-5|h-6\s+w-6|p-0\.5)\b(?![\s\S]{0,100}?\bmin-[wh]-\[44px\]\b)/,
      remediation: 'Ensure all interactive touch targets meet WCAG 2.2 minimum physical dimensions of >= 44x44px (min-h-[44px] min-w-[44px]).'
    },
    {
      id: 'VISUAL_AUDITOR_SHALLOW_PIXEL_ONLY_DIFF',
      severity: 'WARN',
      name: 'Single-Probe Pixel-Only Visual Diff Without Structural Content/Typography Role Reconcile',
      regex: /\b(?:pixelmatch|toMatchImageSnapshot)\s*\([^)]{0,160}\)(?![\s\S]{0,300}?\b(?:contentDiff|roleDiff|classifyRole|heading|eyebrow|cta|aria-label)\b)/,
      remediation: 'Pair pixel-level visual diffing (visual-diff) with structural content & typography role verification (content-diff checking eyebrow, heading, cta+href, body, and aria-label).'
    }
  ],
  'cdp-browser-debugging-expert': [
    {
      id: 'CDP_PUBLIC_DEBUG_PORT',
      severity: 'ERROR',
      name: 'Chrome DevTools Protocol Exposed on Public 0.0.0.0 Interface',
      regex: /--remote-debugging-address\s*=\s*0\.0\.0\.0/,
      remediation: 'Bind CDP debugging sockets strictly to loopback (127.0.0.1) or SSH/Unix socket tunnels; exposing 0.0.0.0 allows full remote browser compromise.'
    },
    {
      id: 'CDP_SENSITIVE_HEADER_TRACE_LEAK',
      severity: 'WARN',
      name: 'Unredacted Authorization or Cookie Headers Logged in Network Trace',
      regex: /(?:console\.(?:log|info|debug)|writeFile(?:Sync)?)\s*\([\s\S]{0,160}?(?:authorization|set-cookie|cookie)[\s\S]{0,80}?(?:headers|har|trace)/i,
      remediation: 'Strip Authorization, Cookie, and Set-Cookie headers before persisting or logging CDP/Playwright HAR and network traces.'
    },
    {
      id: 'CDP_WAIT_FOR_TIMEOUT_FLAKE',
      severity: 'WARN',
      name: 'Arbitrary page.waitForTimeout() Sleep in Live Browser Diagnostic Script',
      regex: /\.waitForTimeout\s*\(\s*\d+\s*\)/,
      remediation: 'Replace brittle waitForTimeout sleeps with deterministic Playwright locator assertions, waitForResponse, or CDP event listeners.'
    }
  ]
});
