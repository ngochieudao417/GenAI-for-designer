# Third-party notices

## vercel/chatbot

Files under `src/components/ui/` (except `slider.tsx` and `switch.tsx`), `src/hooks/use-mobile.ts` (API only) and the theme tokens in `src/app/globals.css` are adapted from https://github.com/vercel/chatbot. Layout patterns in `src/components/app-sidebar.tsx`, `src/components/studio/*` and `src/app/page.tsx` follow that project.

Copyright 2024 Vercel, Inc.

Licensed under the Apache License, Version 2.0 (the "License"); you may not use these files except in compliance with the License. You may obtain a copy of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for the specific language governing permissions and limitations under the License.

Changes: removed AI SDK, auth and database code; translated labels to Vietnamese; guarded the sidebar cookie write; rewrote `useIsMobile` with `useSyncExternalStore`.

## prompt-kit

Files under `src/components/prompt-kit/` are adapted from https://github.com/ibelick/prompt-kit.

MIT License

Copyright (c) 2025 Julien Thibeaut

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

Change: `message.tsx` drops the Markdown and Avatar dependencies.

## shadcn/ui

`src/components/ui/slider.tsx` and `switch.tsx` follow shadcn/ui (MIT, https://github.com/shadcn-ui/ui).

## Phosphor Icons

Icons come from the `@phosphor-icons/react` package (MIT, https://github.com/phosphor-icons/react), re-exported in `src/components/icons.tsx`. The Phác logo mark in that file is original.
