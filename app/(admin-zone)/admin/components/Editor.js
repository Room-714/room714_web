"use client";
import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { EnlaceRoom714 } from "./enlaceTiptap";
import {
  Bold,
  Italic,
  List,
  Link as LinkIcon,
  Heading2,
  Heading3,
  Quote,
} from "lucide-react";

// Componente interno para los botones del menú
const MenuButton = ({ onClick, isActive, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`p-2 rounded transition-colors ${
      isActive
        ? "bg-red-500 text-white"
        : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200 shadow-sm"
    }`}
  >
    {children}
  </button>
);

export default function RichTextEditor({ content, onChange }) {
  const editor = useEditor({
    extensions: [
      // StarterKit v3 ya trae Link: se apaga para usar la nuestra, que decide
      // target y rel según el href (enlaceTiptap.js).
      StarterKit.configure({ link: false }),
      EnlaceRoom714,
    ],
    content: content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // 2. Sincronizar el contenido cuando cambia desde fuera (al editar)
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor]); // Se ejecuta cada vez que 'content' cambia en el padre

  if (!editor) return null;

  const addLink = () => {
    const url = window.prompt("Introduce la URL:");
    if (url) {
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: url })
        .run();
    }
  };

  return (
    <div className="border border-gray-300 rounded-xl overflow-hidden bg-white shadow-inner">
      {/* BARRA DE HERRAMIENTAS */}
      <div className="flex flex-wrap gap-2 p-2 bg-gray-50 border-b border-gray-300">
        <MenuButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive("bold")}
        >
          <Bold size={16} strokeWidth={3} />
        </MenuButton>

        <MenuButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive("italic")}
        >
          <Italic size={16} strokeWidth={3} />
        </MenuButton>

        <MenuButton
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          isActive={editor.isActive("heading", { level: 2 })}
        >
          <Heading2 size={16} strokeWidth={3} />
        </MenuButton>

        <MenuButton
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          isActive={editor.isActive("heading", { level: 3 })}
        >
          <Heading3 size={16} strokeWidth={3} />
        </MenuButton>

        <MenuButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive("bulletList")}
        >
          <List size={16} strokeWidth={3} />
        </MenuButton>

        <MenuButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          isActive={editor.isActive("blockquote")}
        >
          <Quote size={16} strokeWidth={3} />
        </MenuButton>

        <MenuButton onClick={addLink} isActive={editor.isActive("link")}>
          <LinkIcon size={16} strokeWidth={3} />
        </MenuButton>
      </div>

      {/* ÁREA DE TEXTO CON ALTURA LIMITADA Y SCROLL */}
      <div className="bg-white overflow-y-auto max-h-75 min-h-37.5 custom-scrollbar">
        <EditorContent
          editor={editor}
          className="px-6 prose prose-sm prose-red max-w-none focus:outline-none selection:bg-red-100"
        />
      </div>
    </div>
  );
}
