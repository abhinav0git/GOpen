# GOpen — Design System

## Vibe
Clean Google Workspace productivity app. Paper-like surfaces, document-type color cues, minimal chrome. Users should immediately recognize this opens local files in Google Docs, Sheets, and Slides.

## Palette
| Role | Token | Hex |
|------|-------|-----|
| Docs primary | `--docs-blue` | `#1a73e8` |
| Sheets accent | `--sheets-green` | `#0f9d58` |
| Slides accent | `--slides-yellow` | `#f9ab00` |
| Surface | `--surface` | `#ffffff` |
| Muted surface | `--surface-muted` | `#f8f9fa` |
| Border | `--border` | `#dadce0` |
| Text primary | `--text-primary` | `#202124` |
| Text secondary | `--text-secondary` | `#5f6368` |
| Danger | `--danger` | `#d93025` |
| Danger surface | `--danger-surface` | `#fce8e6` |

## Typography
- Font: Roboto (Google Material)
- Title: 18px / 600
- Body: 13–14px / 400
- Caption: 11–12px / 400, secondary color

## Components
- **Cards**: 12px radius, 1px `#dadce0` border, soft shadow
- **Format badges**: pill chips with app-colored icon + label
- **Toolbar footer**: pill buttons, Exit ghost + Sign Out danger tint
- **Recent files**: row with colored file-type icon, name, destination app

## Platform
Desktop Electron panel, 500×550px, single column, max-width 448px content.
