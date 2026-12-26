# Specification: BA-PWA-001, public website

<!-- Status: APPROVED 2026-12-25 for development preparation and a local prototype only. Publishing needs a separate approval. -->

## Resumo (pt-BR)
Um site simples e rápido para o cliente ver o cardápio, achar as lojas e entrar em contato.
Aproveita a marca, os textos e as fotos próprias do site anterior.
Não tem formulário, pedido, pagamento, login nem dado de funcionário.
Informação sem confirmação aparece marcada como "To confirm".
Publicar exige outra aprovação.

## Problem and user
Customers need the menu, the right location and a way to ask about catering, mostly on a phone. The earlier page holds only an address and hours.

## What "done" means
- On a phone, a customer reaches the menu, both locations and a contact action from the first screen.
- Pages work on phones and computers, by keyboard and with a screen reader.
- Every unconfirmed detail is labelled, and search engines are told to ignore the draft.
- Nothing about staff or internal systems appears.
- The earlier pages stay exactly as they were.

## Out of scope
Forms, ordering inside the site (only a link to an outside ordering page), payment, accounts, ratings, an investor page, analytics and offline mode. A Team Portal link waits until a portal exists and its address is approved.

## Risk level
Low while local. Medium once published, with a `revisor` review first. High if it ever collects personal data.

## Stack
Registry ids: `github`, `github-actions`, `automated-tests` (Node test runner), `accessibility-checks` (axe). Plain HTML and CSS, one small `javascript` file for the Order group and the journey marker, and `javascript` for the local server and tests. New, tests only: `playwright-core`. Hosting is not decided here.

## Installable app
Feasible with what is here: a manifest and icons, accepted by Chrome on a local address. iPhone needs a real-device check on an HTTPS address. Offline mode is left out because it can show old hours or prices.

## Pieces to build
1. Local prototype with labelled content. **In review**
2. Confirmed hours, contact details, menu and prices.
3. Real-phone and screen reader check.
4. Hosting set-up, publishing and a tested rollback, separately approved.
5. Offline mode, only if customers would benefit.
