import { createCn } from "cn/config";

/**
 * Custom `text-*` type tokens must be registered as font-size, otherwise
 * `cn()` treats them as text-color and drops them next to `text-foreground`
 * (e.g. outline buttons losing Description Accent).
 */
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "h1",
            "h2",
            "h3",
            "h4",
            "lead",
            "body",
            "body-accent",
            "description",
            "description-accent",
            "description-bold",
            "caption",
            "caption-accent",
            "mono",
            "mono-caps",
          ],
        },
      ],
    },
  },
});
