import { QuoteItems } from "./quote-items";
import { celebrate } from "./motion";
import { useState } from "react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { company, type QuoteItem } from "@/lib/catalogue";

export function Quote({
  items,
  update,
}: {
  items: QuoteItem[];
  update: (items: QuoteItem[]) => void;
}) {
  const [fields, setFields] = useState({
    name: "",
    email: "",
    country: "",
    message: "Please confirm availability, packing, freight and dispatch time.",
  });
  const [status, setStatus] = useState("");
  const draft = [
    "Hello RK Stone Exports, I would like a quote.",
    ...items.map((item, i) =>
      [i + 1 + ". " + item.name, item.size, item.quantity]
        .filter(Boolean)
        .join(" | "),
    ),
    fields.message.trim(),
    fields.country.trim() && "Delivery to " + fields.country.trim(),
    [fields.name.trim(), fields.email.trim()].filter(Boolean).join(" | "),
  ]
    .filter(Boolean)
    .join("\n");
  const contact = !!(
    fields.name.trim() &&
    /^[^\s@]+@[^\s@]+$/.test(fields.email) &&
    fields.country.trim()
  );
  const ready = contact && !!fields.message.trim();
  const progress = ready ? 2 : items.length || contact ? 1 : 0;
  return (
    <form
      onChange={() => setStatus("")}
      onSubmit={async (e) => {
        e.preventDefault();
        if (!fields.message.trim()) {
          setStatus("Please enter a message.");
          e.currentTarget.querySelector("textarea")?.focus();
          return;
        }
        const sender = (e.nativeEvent as SubmitEvent).submitter;
        const action = (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
          "value",
        );
        const text = encodeURIComponent(draft);
        if (action === "copy") {
          try {
            await navigator.clipboard.writeText(draft);
            if (sender) celebrate(sender);
            setStatus("Message copied.");
          } catch {
            setStatus("Select and copy the message from the preview above.");
          }
        } else if (action === "email") {
          window.location.href =
            "mailto:" + company.email + "?subject=Stone%20enquiry&body=" + text;
          setStatus("Review and send in your email app.");
        } else {
          window.open(
            "https://wa.me/" + company.phone + "?text=" + text,
            "_blank",
            "noopener,noreferrer",
          );
          setStatus(
            "Review and send in WhatsApp. If it didn’t open, copy the preview above.",
          );
        }
      }}
    >
      <h2 id="quote-title">Request a quote</h2>
      <ol className="progress-line" aria-label="Quote progress">
        {["Enquiry", "Contact", "Review"].map((name, i) => (
          <li
            key={name}
            className={i <= progress ? "reached" : ""}
            aria-current={i === progress ? "step" : undefined}
          >
            {name}
          </li>
        ))}
      </ol>
      <div className="quote-fields">
        <QuoteItems items={items} update={update} />
        {items.length === 0 && (
          <p className="empty-state">
            Send a general enquiry or{" "}
            <a href="#collection">choose a stone</a>
            .
          </p>
        )}
        <div className="pair">
          {(["name", "email", "country", "message"] as const).map((k) => {
            const props = {
              name: k,
              required: true,
              value: fields[k],
              onChange: (
                e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
              ) => setFields({ ...fields, [k]: e.target.value }),
            };
            return (
              <label
                key={k}
                className={k === "message" || k === "country" ? "wide" : ""}
              >
                {
                  {
                    name: "Your name",
                    email: "Email",
                    country: "Delivery city and country",
                    message: "Message",
                  }[k]
                }
                {k === "message" ? (
                  <textarea
                    {...props}
                    rows={3}
                    onBlur={(e) =>
                      setFields({ ...fields, message: e.target.value.trim() })
                    }
                  />
                ) : (
                  <input
                    {...props}
                    pattern={k === "email" ? undefined : ".*\\S.*"}
                    aria-invalid={
                      k === "email" &&
                      !!fields.email &&
                      !/^[^\s@]+@[^\s@]+$/.test(fields.email)
                    }
                    type={k === "email" ? "email" : "text"}
                  />
                )}
                {k === "email" && fields.email && (
                  <small role="status">
                    {/^[^\s@]+@[^\s@]+$/.test(fields.email)
                      ? "Email format looks good"
                      : "Enter an address like name@example.com"}
                  </small>
                )}
              </label>
            );
          })}
        </div>
      </div>
      <div className="quote-review">
        <details open>
          <summary>Message preview</summary>
          <p className="preview">{draft}</p>
        </details>
        <p className="hint">
          You’ll review the draft in WhatsApp before sending it.
        </p>
        <button className="primary full">
          Continue to WhatsApp <ArrowUpRight />
        </button>
        <div className="actions">
          <button value="copy">
            {status === "Message copied." ? <Check /> : <Copy />} Copy message
          </button>
          <button value="email">
            <Mail /> Email
          </button>
        </div>
        <p role="status">{status}</p>
      </div>
    </form>
  );
}
