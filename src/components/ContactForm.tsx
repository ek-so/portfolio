import * as React from "react";
import { SendIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type ContactFormProps = {
  email: string;
  defaultSubject: string;
  className?: string;
};

/** Subject + message → opens the visitor's email app with both prefilled (mailto, no backend). */
export function ContactForm({ email, defaultSubject, className }: ContactFormProps) {
  const id = React.useId();
  const [subject, setSubject] = React.useState(defaultSubject);
  const [body, setBody] = React.useState("");

  function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams({ subject, body });
    // URLSearchParams encodes spaces as "+", which mail clients show literally.
    window.location.href = `mailto:${email}?${params.toString().replaceAll("+", "%20")}`;
  }

  return (
    <form onSubmit={onSubmit} className={cn("flex flex-col gap-3", className)}>
      <label htmlFor={`${id}-subject`} className="sr-only">
        Subject
      </label>
      <Input
        id={`${id}-subject`}
        name="subject"
        value={subject}
        onChange={(event) => setSubject(event.target.value)}
        placeholder="Subject"
      />
      <label htmlFor={`${id}-body`} className="sr-only">
        Message
      </label>
      <Textarea
        id={`${id}-body`}
        name="body"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder="Your message"
        className="max-h-80"
      />
      <Button type="submit" className="mt-1 self-start">
        <SendIcon aria-hidden />
        Send email
      </Button>
    </form>
  );
}
