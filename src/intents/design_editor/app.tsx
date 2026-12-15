import { useState } from "react";
import { useFeatureSupport } from "@canva/app-hooks";
import {
  Button,
  FormField,
  Rows,
  Text,
  TextInput,
  Title,
} from "@canva/app-ui-kit";
import { addElementAtCursor, addElementAtPoint } from "@canva/design";
import { requestOpenExternalUrl } from "@canva/platform";
import { FormattedMessage, useIntl } from "react-intl";
import * as styles from "styles/components.css";

export const REWUU_HOME_URL = "https://rewuu.com";
export const REWUU_FORM_EXAMPLE = "https://rewuu.com/f/your-code";

/**
 * Rewuu form links look like https://rewuu.com/f/<short code>.
 * Returns the canonical https URL, or null when the text isn't a Rewuu form link.
 */
export function normalizeRewuuFormUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:") {
      return null;
    }
    if (!/^(www\.)?rewuu\.com$/i.test(url.hostname)) {
      return null;
    }
    if (!/^\/f\/[A-Za-z0-9_-]+$/.test(url.pathname)) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

export const App = () => {
  const [formUrl, setFormUrl] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const isSupported = useFeatureSupport();
  const addElement = [addElementAtPoint, addElementAtCursor].find((fn) =>
    isSupported(fn),
  );
  const intl = useIntl();

  const normalizedUrl = normalizeRewuuFormUrl(formUrl);
  const hasError = formUrl.trim().length > 0 && !normalizedUrl;

  const onUrlChange = (value: string) => {
    setFormUrl(value);
    setConfirmed(false);
  };

  const onPreview = async () => {
    if (!normalizedUrl) {
      return;
    }
    await requestOpenExternalUrl({ url: normalizedUrl });
  };

  const onAddToDesign = () => {
    if (!normalizedUrl || !addElement) {
      return;
    }
    addElement({
      type: "text",
      children: [`Share your feedback: ${normalizedUrl}`],
    });
    setConfirmed(true);
  };

  return (
    <div className={styles.scrollContainer}>
      <Rows spacing="2u">
        <Title size="small">
          <FormattedMessage
            defaultMessage="Rewuu Feedback Forms"
            description="App title shown at the top of the app panel"
          />
        </Title>
        <Text tone="secondary">
          <FormattedMessage
            defaultMessage="Paste a Rewuu feedback form link to preview it or add it to your design."
            description="Short explanation of what this app does"
          />
        </Text>

        <FormField
          label={
            <FormattedMessage
              defaultMessage="Rewuu feedback form link"
              description="Label for the form link input"
            />
          }
          value={formUrl}
          error={
            hasError
              ? intl.formatMessage(
                  {
                    defaultMessage: "Enter a Rewuu form link, like {example}.",
                    description:
                      "Validation message shown for a link that isn't a Rewuu form link",
                  },
                  { example: REWUU_FORM_EXAMPLE },
                )
              : undefined
          }
          control={(props) => (
            <TextInput
              {...props}
              type="url"
              placeholder={REWUU_FORM_EXAMPLE}
              onChange={onUrlChange}
            />
          )}
        />

        {normalizedUrl ? (
          <Text size="small" tone="tertiary">
            <FormattedMessage
              defaultMessage="Ready to preview: {url}"
              description="Shown when a valid Rewuu form link has been entered"
              values={{ url: normalizedUrl }}
            />
          </Text>
        ) : null}

        <Button
          variant="primary"
          onClick={onPreview}
          disabled={!normalizedUrl}
          tooltipLabel={
            !normalizedUrl
              ? intl.formatMessage({
                  defaultMessage: "Paste a valid Rewuu form link first",
                  description: "Tooltip shown when preview is unavailable",
                })
              : undefined
          }
          stretch
        >
          {intl.formatMessage({
            defaultMessage: "Preview form",
            description: "Button that opens the form link in a new tab",
          })}
        </Button>

        <Button
          variant="secondary"
          onClick={onAddToDesign}
          disabled={!normalizedUrl || !addElement}
          tooltipLabel={
            !addElement
              ? intl.formatMessage({
                  defaultMessage:
                    "This feature isn't supported in the current page",
                  description:
                    "Tooltip shown when adding elements isn't supported",
                })
              : !normalizedUrl
                ? intl.formatMessage({
                    defaultMessage: "Paste a valid Rewuu form link first",
                    description:
                      "Tooltip shown when adding a link is unavailable",
                  })
                : undefined
          }
          stretch
        >
          {intl.formatMessage({
            defaultMessage: "Add link to design",
            description:
              "Button that inserts a text element with the form link",
          })}
        </Button>

        {confirmed ? (
          <Text size="small" tone="tertiary">
            <FormattedMessage
              defaultMessage="Added a text element with your form link."
              description="Confirmation after inserting the link into the design"
            />
          </Text>
        ) : null}

        <Text size="xsmall" tone="tertiary">
          <FormattedMessage
            defaultMessage="Rewuu — AI customer feedback software. Every Rewuu form has one link you can share anywhere."
            description="Footer text with the Rewuu website description"
          />
        </Text>
      </Rows>
    </div>
  );
};
