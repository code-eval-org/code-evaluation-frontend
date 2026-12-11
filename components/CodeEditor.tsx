"use client";

import type { ReactCodeMirrorProps } from "@uiw/react-codemirror";
import { indentWithTab } from "@codemirror/commands";
import { HighlightStyle, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { python } from "@codemirror/lang-python";
import { EditorView, keymap } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef } from "react";

const CodeMirror = dynamic<ReactCodeMirrorProps>(
  () => import("@uiw/react-codemirror").then((module) => module.default),
  {
    ssr: false,
    loading: () => <div className="editor-loading">Loading Python editor…</div>,
  },
);

const editorTheme = EditorView.theme(
  {
    "&": {
      height: "100%",
      backgroundColor: "var(--code-bg)",
      color: "var(--text)",
      fontSize: "13px",
    },
    ".cm-scroller": {
      fontFamily:
        '"JetBrains Mono", "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace',
      lineHeight: "1.65",
    },
    ".cm-content": {
      padding: "18px 0 56px",
      caretColor: "var(--accent)",
    },
    ".cm-line": {
      padding: "0 18px 0 10px",
    },
    ".cm-gutters": {
      minWidth: "48px",
      borderRight: "1px solid var(--border)",
      backgroundColor: "var(--code-bg)",
      color: "var(--muted)",
    },
    ".cm-activeLine": {
      backgroundColor: "var(--accent-soft)",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "var(--accent-soft)",
      color: "var(--text-soft)",
    },
    ".cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection": {
      backgroundColor: "var(--editor-selection) !important",
    },
    ".cm-cursor": {
      borderLeftColor: "var(--accent)",
    },
    "&.cm-focused": {
      outline: "none",
    },
    ".cm-tooltip": {
      overflow: "hidden",
      border: "1px solid var(--border)",
      borderRadius: "9px",
      backgroundColor: "var(--panel)",
      boxShadow: "var(--shadow-md)",
    },
    ".cm-panels": {
      backgroundColor: "var(--panel-soft)",
    },
  },
  { dark: true },
);

const editorHighlight = HighlightStyle.define([
  {
    tag: [
      tags.keyword,
      tags.controlKeyword,
      tags.moduleKeyword,
      tags.operatorKeyword,
      tags.definitionKeyword,
    ],
    color: "var(--syntax-keyword)",
  },
  {
    tag: [tags.string, tags.special(tags.string), tags.regexp, tags.character],
    color: "var(--syntax-string)",
  },
  {
    tag: [tags.number, tags.bool, tags.null, tags.atom],
    color: "var(--syntax-number)",
  },
  {
    tag: [tags.comment, tags.lineComment, tags.blockComment, tags.docComment],
    color: "var(--syntax-comment)",
    fontStyle: "italic",
  },
  {
    tag: [tags.function(tags.variableName), tags.function(tags.propertyName)],
    color: "var(--syntax-function)",
  },
  {
    tag: [
      tags.variableName,
      tags.propertyName,
      tags.definition(tags.variableName),
      tags.local(tags.variableName),
    ],
    color: "var(--syntax-variable)",
  },
  {
    tag: [tags.typeName, tags.className, tags.namespace, tags.definition(tags.typeName)],
    color: "var(--syntax-type)",
  },
  {
    tag: [tags.operator, tags.punctuation, tags.bracket, tags.derefOperator],
    color: "var(--syntax-operator)",
  },
  {
    tag: [tags.meta, tags.annotation, tags.processingInstruction],
    color: "var(--syntax-comment)",
  },
  {
    tag: tags.invalid,
    color: "var(--red)",
  },
]);

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function CodeEditor({ value, onChange, onSubmit }: CodeEditorProps) {
  const submitRef = useRef(onSubmit);

  useEffect(() => {
    submitRef.current = onSubmit;
  }, [onSubmit]);

  const extensions = useMemo(
    () => [
      python(),
      indentUnit.of("    "),
      syntaxHighlighting(editorHighlight),
      EditorView.lineWrapping,
      keymap.of([
        {
          key: "Mod-Enter",
          run: () => {
            submitRef.current();
            return true;
          },
        },
        indentWithTab,
      ]),
    ],
    [],
  );

  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      extensions={extensions}
      theme={editorTheme}
      height="100%"
      className="code-editor"
      basicSetup={{
        lineNumbers: true,
        foldGutter: true,
        highlightActiveLine: true,
        bracketMatching: true,
        closeBrackets: true,
        autocompletion: true,
        indentOnInput: true,
      }}
      aria-label="Python code editor"
    />
  );
}
