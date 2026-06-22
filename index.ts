import { Handler, interpretOutline } from "./interpreter";
import { parseOutline } from "./outline";
import { Rule, validateOutline } from "./validator";

const mindMap = parseOutline("root\n\tfoo\n\tbar\n\t\tHello world!\n\tbaz")
const items: string[] = []
const handlers: Handler<string[]>[] = [
{
    pattern: /([a-zA-Z]+)/,
    action(node, ctx, match) {
        console.log(match[1])
    },
    children: 
    [
        {
            pattern: /foo/,
            action(node, ctx, match) {
                console.log("Hello world!!!")
            },
            children: []
        },
        {
            pattern: /(ba.)/,
            action(node, ctx, match) {
                ctx.push(match[1])
            },
            children: undefined
        }
    ]
}
]


interpretOutline(mindMap, handlers, items).then(() => {
    console.log(items)
})
