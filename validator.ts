import type { Node } from "./outline.ts";

export interface Rule {
  pattern: RegExp;
  children?: Rule[];  // undefined = potomci se nevalidují; [] = potomci nejsou povoleni
}

export interface ValidationError {
  path: string[];
  message: string;
}

export function validateOutline(nodes: Node[], rules: Rule[]): ValidationError[] {
  const errors: ValidationError[] = [];

  function visit(node: Node, allowedRules: Rule[], path: string[]): void {
    const currentPath = [...path, node.value];
    const matchedRule = allowedRules.find((r) => r.pattern.test(node.value));

    if (!matchedRule) {
      const patterns = allowedRules.map((r) => r.pattern.toString()).join(", ");
      errors.push({
        path: currentPath,
        message: `Hodnota "${node.value}" neodpovídá žádnému povolenému vzoru: ${patterns}`,
      });
      return;
    }

    if (matchedRule.children !== undefined) {
      if (matchedRule.children.length === 0 && node.children.length > 0) {
        errors.push({
          path: currentPath,
          message: `Uzel "${node.value}" nesmí mít potomky.`,
        });
        return;
      }
      for (const child of node.children) {
        visit(child, matchedRule.children, currentPath);
      }
    }
  }

  for (const node of nodes) {
    visit(node, rules, []);
  }

  return errors;
}
