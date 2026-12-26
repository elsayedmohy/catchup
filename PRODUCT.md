# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

Mobile-first people who discover links and posts across social apps (Instagram, TikTok, Facebook, WhatsApp) and browsers, want to save them with as little effort as possible, and switch between phone and desktop. Desktop web users revisit and manage the same library.

## Product Purpose

A unified personal library for links and content saved from other apps through native share sheets. "Save once, find anywhere": share a link from any app, then retrieve it from any authenticated device. Success means valid shared URLs save reliably (>99% target), in under 3 seconds, and appear on other devices within 5 seconds (targets from `docs/product-requirements.md`).

## Positioning

Native share-sheet integration (iOS Share Extension and Android `ACTION_SEND`) with auto-save in 0–1 taps after choosing Catchup, paired with one searchable inbox across devices. The critical differentiator documented in `docs/product-requirements.md` is that saving starts inside the app where the content was found, not inside Catchup.

## Operating Context

Sharing a URL or text containing a URL from a social app or browser into Catchup via the OS share sheet; browsing, searching, filtering, and archiving the saved library on web and mobile. Sharing must tolerate poor connectivity and malformed payloads; on mobile, shares made while signed out are queued and saved after login.

## Capabilities and Constraints

- One shared product record covers `apps/web` and `apps/mobile` (confirmed scope); `apps/share-poc` is a kept reference prototype, not the product.
- Account: registration, login, account deletion, server-authoritative per-user data isolation. Web uses an HttpOnly cookie session with server-side API calls; mobile uses bearer tokens (60-minute access tokens, no refresh token).
- Library: paginated unified inbox sorted by recency, search by title or URL, filter by source, sorting by save date, item detail, open original URL, archive/restore/delete, duplicate handling by canonical URL, light/dark themes, RTL-aware foundation.
- Metadata extraction is best-effort, synchronous on save, and SSRF-protected; share success does not depend on it.
- Mobile saves text/URL shares only (no images or files) and has no offline cache.
- Unresolved questions in the PRD: Apple Developer account for iOS distribution, duplicate policy details, source detection rules, metadata extraction limits, offline behavior, and share payload variations.
- Out of MVP scope: AI summaries or recommendations, video downloading/transcription, importing existing platform saves, private social content access, social features or shared collections, advanced tags/collections, browser extensions, complex notifications, and an admin dashboard.

## Brand Commitments

Name: Catchup. Core value phrase: "Save once, find anywhere". Content-first, personal library aesthetic; privacy-minded, with no tracking of shared content beyond what is needed to store it. Privacy policy and terms of service pages exist on web; mobile links to them when `EXPO_PUBLIC_WEB_URL` is configured.

## Evidence on Hand

`README.md`, `docs/product-requirements.md`, `docs/user-flows.md`. Verified: API with 82 tests and 33 live smoke checks; web app exercised end-to-end in a browser; Android 15 emulator run including the system share sheet and signed-out share queue. Not verified: physical Android devices, shares from Instagram/TikTok/Facebook/WhatsApp, iOS builds or device runs (blocked on an Apple Developer team), and any production deployment.

## Product Principles

- Save once, find anywhere: the native share sheet is the primary entry point, with 0–1 taps after share selection.
- Reliability over enrichment: a valid shared link saves even when metadata extraction fails or connectivity is poor; signed-out shares are queued.
- Privacy by default: no tracking beyond storing what is needed, with server-authoritative per-user authorization.
- One consistent library across devices: unified inbox, search, source filter, and archive/restore/delete on both web and mobile.

## Accessibility & Inclusion

WCAG AA target, touch targets of at least 44pt, light/dark themes, and an RTL-aware design foundation (`docs/product-requirements.md`).
