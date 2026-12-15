import { createCn } from "cn/config";

/**
 * Custom `text-*` type tokens must be registered as font-size, otherwise
 * `cn()` treats them as text-color and drops them next to `text-primary`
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
      /** Custom radius token, so `rounded-md` etc. can override the button's `rounded-pill`. */
      rounded: [{ rounded: ["pill"] }],
      /** `bg-grid` is a pattern, so it must not drop the background colour next to it. */
      "bg-image": [{ bg: ["grid"] }],
    },
  },
});
