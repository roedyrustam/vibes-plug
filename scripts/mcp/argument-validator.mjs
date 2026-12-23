/**
 * Lightweight runtime JSON-Schema-subset validator for MCP tool arguments.
 * Validates required fields, primitive types, enums, arrays, and nested objects
 * without external dependencies.
 */

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function matchesType(value, expectedType) {
  switch (expectedType) {
    case 'string':
      return typeof value === 'string';
    case 'number':
      return typeof value === 'number' && Number.isFinite(value);
    case 'integer':
      return Number.isInteger(value);
    case 'boolean':
      return typeof value === 'boolean';
    case 'array':
      return Array.isArray(value);
    case 'object':
      return isPlainObject(value);
    case 'null':
      return value === null;
    default:
      return true;
  }
}

function validateNode(value, schema, pathLabel, errors) {
  if (!schema || typeof schema !== 'object') return;

  if (schema.type && !matchesType(value, schema.type)) {
    errors.push(`${pathLabel} must be of type ${schema.type}`);
    return;
  }

  if (Array.isArray(schema.enum) && !schema.enum.includes(value)) {
    errors.push(`${pathLabel} must be one of: ${schema.enum.join(', ')}`);
  }

  if (schema.type === 'array' && Array.isArray(value)) {
    if (typeof schema.minItems === 'number' && value.length < schema.minItems) {
      errors.push(`${pathLabel} must contain at least ${schema.minItems} item(s)`);
    }
    if (schema.items) {
      value.forEach((item, index) => validateNode(item, schema.items, `${pathLabel}[${index}]`, errors));
    }
    return;
  }

  if (isPlainObject(value)) {
    const properties = isPlainObject(schema.properties) ? schema.properties : {};
    if (Array.isArray(schema.required)) {
      for (const requiredKey of schema.required) {
        if (!(requiredKey in value) || value[requiredKey] === undefined) {
          errors.push(`Missing required argument '${pathLabel === 'arguments' ? requiredKey : `${pathLabel}.${requiredKey}`}'`);
        }
      }
    }
    for (const [key, propSchema] of Object.entries(properties)) {
      if (key in value && value[key] !== undefined) {
        validateNode(value[key], propSchema, pathLabel === 'arguments' ? key : `${pathLabel}.${key}`, errors);
      }
    }
  }
}

/**
 * @param {{ inputSchema?: object }} tool
 * @param {unknown} args
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateToolArguments(tool, args) {
  const errors = [];
  const input = args === undefined || args === null ? {} : args;

  if (!isPlainObject(input)) {
    return { valid: false, errors: ["'arguments' must be a JSON object"] };
  }

  const schema = tool?.inputSchema;
  if (!schema) return { valid: true, errors: [] };

  validateNode(input, schema, 'arguments', errors);
  return { valid: errors.length === 0, errors };
}
