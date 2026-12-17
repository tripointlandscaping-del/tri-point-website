import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  directFormUrl,
  mergeAttribution,
  readAttributionFromSearch,
  withAttribution,
} from "../app/lib/attribution";
import { QUOTE_FORM_URL, isJobberSubmit, isQuoteFormWindow } from "../app/lib/jobberSubmit";
import { ADS_CONVERSION_EVENT, buildLeadEvents } from "../app/lib/leadEvents";

describe("campaign tags", () => {
  it("reads utm tags and a QR ref from the landing URL", () => {
    const tags = readAttributionFromSearch(
      "?utm_source=google&utm_medium=cpc&utm_campaign=lawn-2027&ref=door-hanger",
    );
    assert.deepEqual(tags, {
      utm_source: "google",
      utm_medium: "cpc",
      utm_campaign: "lawn-2027",
      ref: "door-hanger",
    });
  });

  it("keeps a saved campaign when the next page has no tags", () => {
    const saved = { utm_source: "google", utm_campaign: "lawn-2027" };
    assert.deepEqual(mergeAttribution(saved, {}), saved);
  });

  it("replaces the saved campaign when a new tagged link is opened", () => {
    const saved = { utm_source: "google", utm_campaign: "lawn-2027" };
    assert.deepEqual(mergeAttribution(saved, { utm_source: "postcard", ref: "postcard" }), {
      utm_source: "postcard",
      ref: "postcard",
    });
  });

  it("puts saved tags on the Jobber form URL when the estimate page has none", () => {
    const url = new URL(
      withAttribution(
        QUOTE_FORM_URL,
        { utm_source: "google", utm_medium: "cpc", utm_campaign: "lawn-2027", ref: "door-hanger" },
        "",
      ),
    );
    assert.equal(url.searchParams.get("form_id"), "1714768");
    assert.equal(url.searchParams.get("utm_source"), "google");
    assert.equal(url.searchParams.get("utm_medium"), "cpc");
    assert.equal(url.searchParams.get("utm_campaign"), "lawn-2027");
    assert.equal(url.searchParams.get("ref"), "door-hanger");
  });

  it("does not duplicate tags Jobber's script already copies from the page", () => {
    const url = new URL(
      withAttribution(QUOTE_FORM_URL, { utm_source: "old" }, "?utm_source=google&utm_medium=cpc"),
    );
    assert.equal(url.searchParams.getAll("utm_source").length, 0);
    assert.equal(url.searchParams.get("utm_medium"), null);
  });

  it("includes page tags on a direct Jobber link", () => {
    const url = new URL(
      directFormUrl(QUOTE_FORM_URL, { utm_source: "old" }, "?utm_source=google&utm_medium=cpc&ref=postcard"),
    );
    assert.equal(url.searchParams.get("utm_source"), "google");
    assert.equal(url.searchParams.get("utm_medium"), "cpc");
    assert.equal(url.searchParams.get("ref"), "postcard");
    assert.equal(url.searchParams.get("form_id"), "1714768");
  });

  it("sends a QR ref as the Jobber lead source when no utm_source is present", () => {
    const url = new URL(withAttribution(QUOTE_FORM_URL, { ref: "postcard" }, ""));
    assert.equal(url.searchParams.get("ref"), "postcard");
    assert.equal(url.searchParams.get("utm_source"), "postcard");
  });
});

describe("quote form submit signal", () => {
  it("ignores Jobber resize and dialog messages", () => {
    assert.equal(isJobberSubmit("640px"), false);
    assert.equal(isJobberSubmit("1200"), false);
    assert.equal(isJobberSubmit("close"), false);
    assert.equal(isJobberSubmit("scrolltop"), false);
    assert.equal(isJobberSubmit("recaptcha-setup"), false);
    assert.equal(isJobberSubmit(""), false);
  });

  it("accepts the success messages Jobber can post", () => {
    assert.equal(isJobberSubmit("submitted"), true);
    assert.equal(isJobberSubmit("work_request_submitted"), true);
    assert.equal(isJobberSubmit("Thank you!"), true);
    assert.equal(isJobberSubmit("Thank you for submitting your request."), true);
    assert.equal(isJobberSubmit({ submitted: true }), true);
    assert.equal(isJobberSubmit({ event: "form_submitted" }), true);
    assert.equal(isJobberSubmit({ success: true, type: "work_request" }), true);
  });

  it("only treats the quote form frame as the quote submission", () => {
    const quote = {} as Window;
    const careers = {} as Window;
    assert.equal(isQuoteFormWindow(quote, quote), true);
    assert.equal(isQuoteFormWindow(careers, quote), false);
    assert.equal(isQuoteFormWindow(quote, null), false);
  });
});

describe("Contact Us conversion event", () => {
  it("does not fire ads_conversion_Contact_Us_1 for a call or a text", () => {
    for (const method of ["call", "text"] as const) {
      const names = buildLeadEvents(method, { utm_source: "google" }, "AW-17037272520/testlabel").map(
        (event) => event.name,
      );
      assert.deepEqual(names, ["quote_request"]);
    }
  });

  it("fires the same Contact Us event only for a confirmed form submit", () => {
    const events = buildLeadEvents(
      "form",
      { utm_source: "google", utm_medium: "cpc", utm_campaign: "lawn-2027", ref: "door-hanger" },
      "AW-17037272520/testlabel",
    );
    assert.equal(events[0].name, "quote_request");
    assert.equal(events[0].params.method, "form");
    assert.equal(events[0].params.utm_campaign, "lawn-2027");
    assert.equal(events[1].name, ADS_CONVERSION_EVENT);
    assert.equal(events[1].params.utm_source, "google");
    assert.equal(events[1].params.ref, "door-hanger");
    assert.deepEqual(events[2], {
      name: "conversion",
      params: { send_to: "AW-17037272520/testlabel" },
    });
  });

  it("keeps the Ads send_to call unchanged and omits it when the setting is absent", () => {
    const events = buildLeadEvents("form", {}, undefined);
    assert.deepEqual(
      events.map((event) => event.name),
      ["quote_request", ADS_CONVERSION_EVENT],
    );
  });
});
