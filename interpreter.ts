import type { Node } from "./outline.ts";

export interface Handler<TContext = unknown> {
  pattern: RegExp;
  action: (node: Node, context: TContext, match: RegExpMatchArray) => void | Promise<void>;
  children?: Handler<TContext>[];  // undefined = potomci se neprochází; [] = potomci jsou povoleni bez handleru
}

export async function interpretOutline<TContext = unknown>(
  nodes: Node[],
  handlers: Handler<TContext>[],
  context: TContext
): Promise<void> {
  async function visit(node: Node, allowedHandlers: Handler<TContext>[]): Promise<void> {
    let matchedHandler: Handler<TContext> | undefined;
    let matchResult: RegExpMatchArray | null = null;

    for (const handler of allowedHandlers) {
      matchResult = node.value.match(handler.pattern);
      if (matchResult) {
        matchedHandler = handler;
        break;
      }
    }

    if (!matchedHandler || !matchResult) return;

    await matchedHandler.action(node, context, matchResult);

    if (matchedHandler.children !== undefined) {
      for (const child of node.children) {
        await visit(child, matchedHandler.children);
      }
    }
  }

  for (const node of nodes) {
    await visit(node, handlers);
  }
}
