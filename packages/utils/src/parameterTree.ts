/**
 * Framework-free model of the Parameter tree block (React + Vue): a request
 * schema as data in, edits out. Ids are dotted name paths (`filters.range`).
 * Visible rows, aria-level / setsize / posinset and the keyboard model come
 * from the shared tree helpers in `./tree`; this file adds what the schema
 * needs on top: type qualifiers, constraint chips, the lit path, immutable
 * edits, the required count and the JSON Schema export.
 */

/** A parameter's type as the block shows it (`enum` and `date-time` are JSON Schema strings). */
export type ParameterTreeType =
  | 'string'
  | 'integer'
  | 'number'
  | 'boolean'
  | 'object'
  | 'array'
  | 'enum'
  | 'date-time';

export interface ParameterTreeParam {
  /** Property name (code: drawn monospace). Unique among its siblings. */
  name: string;
  type: ParameterTreeType;
  required?: boolean;
  description?: string;
  /** Format shown as a constraint chip (`ISO 8601`, `email`, `uri`); on a string it is also the pill's qualifier. */
  format?: string;
  /** `enum`: the allowed values. */
  values?: string[];
  /** Default value; for an `enum`, one of `values`. */
  default?: string | number | boolean;
  /** Inclusive range of a number or integer. */
  min?: number;
  max?: number;
  /** `array`: the item type (default `string`). */
  items?: string;
  /** A sample value, shown as an "e.g." chip on a string without a format. */
  example?: string;
  /** `object`: nested parameters. */
  children?: ParameterTreeParam[];
}

/** One schema node, shaped for the tree helpers (`id`, `label`, `children`). */
export interface ParameterTreeNode {
  /** Dotted path of names, e.g. `filters.range.updatedAfter`. */
  id: string;
  /** The parameter's name (type-ahead matches it). */
  label: string;
  param: ParameterTreeParam;
  parentId: string | null;
  /** aria-level, 1-based. */
  level: number;
  /** aria-posinset, 1-based. */
  posinset: number;
  /** aria-setsize. */
  setsize: number;
  /** Nested parameters; absent on a leaf (a leaf opens its drawer instead). */
  children?: ParameterTreeNode[];
}

/** The schema as tree nodes (every node keeps its parameter). */
export function parameterTreeNodes(
  schema: readonly ParameterTreeParam[],
  parent: ParameterTreeNode | null = null,
): ParameterTreeNode[] {
  return schema.map((param, i) => {
    const node: ParameterTreeNode = {
      id: parent ? `${parent.id}.${param.name}` : param.name,
      label: param.name,
      param,
      parentId: parent ? parent.id : null,
      level: parent ? parent.level + 1 : 1,
      posinset: i + 1,
      setsize: schema.length,
    };
    if (param.children && param.children.length) node.children = parameterTreeNodes(param.children, node);
    return node;
  });
}

/** Every node by id, depth-first. */
export function parameterTreeIndex(nodes: readonly ParameterTreeNode[]): Map<string, ParameterTreeNode> {
  const map = new Map<string, ParameterTreeNode>();
  const walk = (list: readonly ParameterTreeNode[]) =>
    list.forEach((n) => {
      map.set(n.id, n);
      if (n.children) walk(n.children);
    });
  walk(nodes);
  return map;
}

/** The node and its ancestors, root first. */
export function parameterTreeChain(
  index: ReadonlyMap<string, ParameterTreeNode>,
  id: string | null,
): ParameterTreeNode[] {
  const chain: ParameterTreeNode[] = [];
  for (let n = id ? index.get(id) : undefined; n; n = n.parentId ? index.get(n.parentId) : undefined) chain.unshift(n);
  return chain;
}

/** Ids of every node with nested parameters (what Expand all opens). */
export function parameterTreeBranchIds(nodes: readonly ParameterTreeNode[]): string[] {
  const ids: string[] = [];
  const walk = (list: readonly ParameterTreeNode[]) =>
    list.forEach((n) => {
      if (n.children) {
        ids.push(n.id);
        walk(n.children);
      }
    });
  walk(nodes);
  return ids;
}

/** Containers (`object`, `array`) draw a hollow tone square; values a filled one. */
export function parameterTreeIsContainer(param: ParameterTreeParam): boolean {
  return param.type === 'object' || param.type === 'array';
}

/** The pill's one muted qualifier: a string's format, an enum's or object's size, an array's item type. */
export function parameterTreeQualifier(param: ParameterTreeParam): string {
  switch (param.type) {
    case 'string':
      return param.format ?? '';
    case 'enum':
      return String(param.values?.length ?? 0);
    case 'object':
      return String(param.children?.length ?? 0);
    case 'array':
      return param.items ?? 'string';
    default:
      return '';
  }
}

export type ParameterTreeConstraintKind = 'format' | 'items' | 'default' | 'range' | 'example';

export interface ParameterTreeConstraint {
  kind: ParameterTreeConstraintKind;
  /** The value, as code. */
  value: string;
}

/** The constraint chips of a leaf's drawer (an enum shows its values instead). */
export function parameterTreeConstraints(param: ParameterTreeParam): ParameterTreeConstraint[] {
  const out: ParameterTreeConstraint[] = [];
  if (param.format) out.push({ kind: 'format', value: param.format });
  if (param.type === 'array') out.push({ kind: 'items', value: param.items ?? 'string' });
  if (param.default !== undefined && param.type !== 'enum') out.push({ kind: 'default', value: String(param.default) });
  if (param.min !== undefined || param.max !== undefined)
    out.push({ kind: 'range', value: `${param.min ?? ''}–${param.max ?? ''}` });
  if (param.type === 'string' && param.example && !param.format) out.push({ kind: 'example', value: param.example });
  return out;
}

/**
 * The lit spine: the path down to the focused row, plus every child of it when
 * it is an open branch. `lit` rows draw their elbow in brand, their parents'
 * stems (`stem`) and the spine past earlier siblings (`pass`) light with them.
 */
export interface ParameterTreeLit {
  lit: Set<string>;
  stem: Set<string>;
  pass: Set<string>;
}

export function parameterTreeLit(
  index: ReadonlyMap<string, ParameterTreeNode>,
  focusedId: string | null,
  expanded: ReadonlySet<string>,
): ParameterTreeLit {
  const lit = new Set<string>();
  const stem = new Set<string>();
  const pass = new Set<string>();
  const focused = focusedId ? index.get(focusedId) : undefined;
  if (!focused) return { lit, stem, pass };
  const marks = parameterTreeChain(index, focused.id);
  if (focused.children && expanded.has(focused.id)) marks.push(...focused.children);
  for (const n of marks) {
    lit.add(n.id);
    const parent = n.parentId ? index.get(n.parentId) : undefined;
    if (!parent?.children) continue;
    stem.add(parent.id);
    parent.children.slice(0, n.posinset - 1).forEach((s) => pass.add(s.id));
  }
  return { lit, stem, pass };
}

/** The schema with one parameter (by dotted id) patched; other branches keep their identity. */
export function parameterTreeUpdate(
  schema: readonly ParameterTreeParam[],
  id: string,
  patch: Partial<Omit<ParameterTreeParam, 'name' | 'children'>>,
): ParameterTreeParam[] {
  const [head, ...rest] = id.split('.');
  return schema.map((p) => {
    if (p.name !== head) return p;
    if (!rest.length) return { ...p, ...patch };
    return { ...p, children: parameterTreeUpdate(p.children ?? [], rest.join('.'), patch) };
  });
}

/** How many parameters there are, and how many are required, at every level. */
export function parameterTreeCount(schema: readonly ParameterTreeParam[]): { total: number; required: number } {
  let total = 0;
  let required = 0;
  const walk = (list: readonly ParameterTreeParam[]) =>
    list.forEach((p) => {
      total += 1;
      if (p.required) required += 1;
      if (p.children) walk(p.children);
    });
  walk(schema);
  return { total, required };
}

export interface ParameterTreeJsonSchema {
  type?: string;
  format?: string;
  enum?: string[];
  default?: string | number | boolean;
  minimum?: number;
  maximum?: number;
  description?: string;
  items?: { type: string };
  properties?: Record<string, ParameterTreeJsonSchema>;
  required?: string[];
}

function jsonProperties(list: readonly ParameterTreeParam[]): Pick<ParameterTreeJsonSchema, 'properties' | 'required'> {
  const properties: Record<string, ParameterTreeJsonSchema> = {};
  const required: string[] = [];
  for (const p of list) {
    const s: ParameterTreeJsonSchema = {};
    if (p.type === 'enum') {
      s.type = 'string';
      s.enum = [...(p.values ?? [])];
      if (p.default !== undefined) s.default = p.default;
    } else if (p.type === 'date-time') {
      s.type = 'string';
      s.format = 'date-time';
    } else if (p.type === 'array') {
      s.type = 'array';
      s.items = { type: p.items ?? 'string' };
    } else s.type = p.type;
    if (p.type === 'string' && p.format) s.format = p.format;
    if (p.default !== undefined && p.type !== 'enum') s.default = p.default;
    if (p.min !== undefined) s.minimum = p.min;
    if (p.max !== undefined) s.maximum = p.max;
    if (p.description) s.description = p.description;
    if (p.children) Object.assign(s, jsonProperties(p.children));
    properties[p.name] = s;
    if (p.required) required.push(p.name);
  }
  return required.length ? { properties, required } : { properties };
}

/** The schema as JSON Schema (an object of properties with its `required` lists). */
export function parameterTreeToJsonSchema(schema: readonly ParameterTreeParam[]): ParameterTreeJsonSchema {
  return { type: 'object', ...jsonProperties(schema) };
}
