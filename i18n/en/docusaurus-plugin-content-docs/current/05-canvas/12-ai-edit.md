---
title: AI Editing a Canvas
sidebar_label: AI Editing a Canvas
---

# 5.12 AI Editing a Canvas

AI editing modifies an existing canvas dashboard in the AI assistant through natural language. Unlike AI-generated canvases, AI editing only updates the specified dashboard; it never creates, replaces, or deletes a dashboard.

Editing covers data bindings, expressions, text, canvas appearance, symbol styles, states and animations, symbol creation and removal, layout, and connections. Every change is submitted as one batch: the assistant reads the current canvas, shows a change summary, and writes in place after confirmation.

## 5.12.1 Prerequisites

Confirm the following conditions before using AI editing:

- A working [AI connection](../08-ai-powered-insights/01-connecting-to-llm.md) is configured and the AI service is available.
- The target dashboard is a canvas dashboard (CANVAS) and the current user has permission to edit the element that owns it.
- The element that owns the dashboard is selected in the Explorer and the dashboard is visible on the **Dashboards** tab.
- Attributes to bind are already defined on the element; attribute names must come from the element context, and the AI never guesses them.
- The AI assistant is available only in the Explorer's right-hand workspace. The full-screen 2D canvas editor does not show the AI assistant, so in-place edits start from the Explorer.

## 5.12.2 Procedure

AI editing proceeds in four stages: identify the dashboard, describe the change, review the summary, and confirm the write.

1. Select the element that owns the dashboard in the Explorer and open the [AI assistant](../08-ai-powered-insights/06-natural-language-queries.md) in the right-hand workspace.
2. Name the target dashboard and describe the change. For example:

   ```text
   Change the background of "Compressor Station 2" to dark, top-align the three compressors, and distribute them evenly.
   ```

3. The assistant reads the canvas settings and symbol inventory, then produces a change summary. The summary lists target symbols, current values, new values, bound attribute paths, and units. For deletions it lists the deleted symbol ID, text, and position.
4. Review the summary. To change a target or the scope, say so before confirming; the assistant re-reads the canvas and replans without writing anything.
5. Click **Execute** on the confirmation card. Before writing, the system re-reads the canvas and checks whether the scene changed. If another window modified the canvas, the edit is rejected and must be restarted.
6. After the write, the assistant reports the number of changed symbols, created and deleted symbol IDs, bound symbol count, and the verification result. When verification fails, check the result in the 2D canvas editor.

## 5.12.3 Editable Content

AI editing supports the following changes. Every change is constrained by an allowlist and value ranges; out-of-range content is rejected and the whole batch is not written.

| Category | Editable content |
|---|---|
| Data binding | Bind a symbol property to an element attribute; remove an existing binding |
| Expression binding | Bind a computed value using a formula or StringBuilder expression; mutually exclusive with direct bindings |
| Text | Change the static text of a standalone symbol |
| Canvas appearance | Canvas width and height, grid and grid size, ruler, background color, default fill color, adaptive switches |
| Dashboard metadata | Dashboard name, description, time range, refresh interval, timezone |
| Symbol style | Stroke color, fill color, line width, dash, corner radius, opacity, text color and font, alignment, visibility |
| Line style | Line color, line width, dash, arrows, automatic obstacle avoidance, flow animation type, flow color and speed |
| State rules | Value-driven state table: switch a color or play a symbol animation when a condition matches |
| Animation | Built-in frame animation presets with cycle count, autoplay, and state retention |
| Symbol creation and removal | Add a basic shape or text symbol; delete or duplicate a standalone symbol |
| Layout | Align left, right, or center horizontally; align top, middle, or bottom vertically; distribute evenly horizontally or vertically |
| Connection | Draw a straight line between two existing symbols, snapping each end to the midpoint of the facing edge |

## 5.12.4 Limitations and Safety Constraints

AI editing has the following scope and confirmation constraints:

- Only one existing canvas dashboard is edited per request; the assistant never creates, replaces, or deletes a dashboard.
- Move, resize, delete, duplicate, and layout apply only to standalone symbols: not part of a combined shape, no child symbols, no connected lines or followers, not referenced by other symbols, and not locked.
- Combined shapes accept data bindings and style changes; change their text, position, size, or existence in the 2D canvas editor.
- Line symbols accept only style and animation changes; bindings, text, and structural changes belong in the 2D canvas editor.
- New symbols are limited to square, rectangle, circle, triangle, diamond, hexagon, pentagon, pentagram, cloud, left arrow, right arrow, two-way arrow, cube, people, message, and text. Images, SVG paths, and icon fonts are not supported.
- Direct and expression bindings are mutually exclusive. Remove the existing binding before writing the other kind on the same symbol property. An expression must provide an owning element ID or element path; when only a path is given, its last segment becomes the owning element.
- The assistant never generates event script actions such as JavaScript or global functions. Use state rules and animation presets for value-driven colors and animations.
- A connection is a geometric line, not an engine-level connection: moving an endpoint later does not move the line. Reconnect it in the 2D canvas editor.
- Embedded chart panels, trend areas, multi-canvas navigation, and image replication are not edited; configure them in the 2D canvas editor.
- Setting the canvas background disables "follow system theme" and switches to a custom background. Re-enable theme following in the 2D canvas editor's canvas properties if needed.
- Every write saves the whole dashboard. A manual list ordering (make-top order) may be reset, matching a save from the 2D editor.
- A write always requires confirmation. Deletion cannot be undone, so check the ID, text, and position of every deleted symbol before confirming.
- The verification flag is authoritative. When verification fails, the write may have taken effect but must be checked in the 2D canvas editor.

## 5.12.5 Prompt Examples

The following examples show common ways to phrase a change:

- **Canvas**: Set the canvas to 1600×900, turn on the grid, and change the background to dark blue.
- **Layout**: Top-align the three pumps, distribute them evenly, and center the title.
- **Style and states**: Give compressor 1 a green rounded border; show green when running and gray when stopped.
- **Animation**: Make the alarm icon blink; add a heartbeat effect to pump 1.
- **Symbols**: Add a title text in the top-right corner; duplicate pump 1 to its right; delete the note at the bottom left.
- **Expression**: Display outlet temperature minus inlet temperature in the "Temperature Difference" text.
- **Connection**: Connect compressor 1 to the air tank, make the pipe green, and add a flow effect.
- **Metadata**: Rename the dashboard to "Compressor Station Live" and set the refresh interval to 15 seconds.

## 5.12.6 Verification and Rollback

After a write, verify the result as follows:

1. Open the target dashboard from the **Dashboards** tab in the Explorer and confirm the canvas appearance, symbols, and bindings.
2. Click **Edit** to open the 2D canvas editor and check the position, style, states, and animations of new symbols, and whether connection endpoints align.
3. If the result is not as expected, adjust and save it manually in the 2D canvas editor. AI editing does not provide automatic rollback.
4. If the confirmation card reports that the scene changed, restart the edit. The system does not blindly retry a write.
