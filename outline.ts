export interface Node {
  value: string;
  children: Node[];
}

export function parseOutline(text: string): Node[] {
  const lines = text.split("\n").filter((line) => line.trim() !== "");

  const root: Node = { value: "", children: [] };
  const stack: { node: Node; depth: number }[] = [{ node: root, depth: -1 }];

  for (const line of lines) {
    const depth = line.match(/^\t*/)?.[0].length ?? 0;
    const value = line.slice(depth);
    const node: Node = { value, children: [] };

    while (stack.length > 1 && stack[stack.length - 1].depth >= depth) {
      stack.pop();
    }

    stack[stack.length - 1].node.children.push(node);
    stack.push({ node, depth });
  }

  return root.children;
}

export function serializeOutline(nodes: Node[]): string {
  const lines: string[] = [];

  function visit(node: Node, depth: number): void {
    if (node.value.includes("\n")) {
      throw new Error(`Hodnota uzlu nesmí obsahovat konce řádků: "${node.value}"`);
    }
    lines.push("\t".repeat(depth) + node.value);
    for (const child of node.children) {
      visit(child, depth + 1);
    }
  }

  for (const node of nodes) {
    visit(node, 0);
  }

  return lines.join("\n");
}
