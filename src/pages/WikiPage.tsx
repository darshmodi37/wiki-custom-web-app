import { useMemo, useState } from 'react'
import {
  FolderOpen,
  Folder as FolderIcon,
  FileText,
  ChevronRight,
  ChevronDown,
  Plus,
  Loader2,
} from 'lucide-react'
import { useFolders } from '@/hooks/useFolders'
import { usePagesByFolder, usePage } from '@/hooks/usePages'
import PageEditor from '@/components/wiki/PageEditor'
import PageViewer from '@/components/wiki/PageViewer'
import type { Folder } from '@/types/wiki'

// ---------------------------------------------------------------------------
// Folder tree helpers
// ---------------------------------------------------------------------------

interface FolderNode extends Folder {
  children: FolderNode[]
}

function buildTree(folders: Folder[]): FolderNode[] {
  const map = new Map<string, FolderNode>()
  folders.forEach((f) => map.set(f.id, { ...f, children: [] }))
  const roots: FolderNode[] = []
  map.forEach((node) => {
    if (node.parentId) {
      map.get(node.parentId)?.children.push(node)
    } else {
      roots.push(node)
    }
  })
  return roots
}

// ---------------------------------------------------------------------------
// Folder sidebar item (recursive)
// ---------------------------------------------------------------------------

function FolderItem({
  node,
  depth,
  selectedFolderId,
  selectedPageId,
  onSelectFolder,
  onSelectPage,
}: {
  node: FolderNode
  depth: number
  selectedFolderId: string | null
  selectedPageId: string | null
  onSelectFolder: (id: string) => void
  onSelectPage: (id: string) => void
}) {
  const [open, setOpen] = useState(depth === 0)
  const isFolderSelected = selectedFolderId === node.id
  const { data: pages, isFetching } = usePagesByFolder(open ? node.id : '')

  return (
    <div>
      <button
        onClick={() => {
          setOpen((o) => !o)
          onSelectFolder(node.id)
        }}
        className={`flex w-full items-center gap-1.5 rounded-md py-1.5 pr-2 text-sm ${
          isFolderSelected
            ? 'bg-slate-100 text-slate-900 font-medium'
            : 'text-slate-700 hover:bg-slate-100'
        }`}
        style={{ paddingLeft: `${8 + depth * 12}px` }}
      >
        {open ? (
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        )}
        {open ? (
          <FolderOpen className="h-4 w-4 shrink-0 text-amber-500" />
        ) : (
          <FolderIcon className="h-4 w-4 shrink-0 text-amber-400" />
        )}
        <span className="truncate">{node.name}</span>
        {isFetching && <Loader2 className="ml-auto h-3 w-3 animate-spin text-slate-300" />}
      </button>

      {open && (
        <div>
          {pages?.map((page) => (
            <button
              key={page.id}
              onClick={() => onSelectPage(page.id)}
              className={`flex w-full items-center gap-2 rounded-md py-1.5 pr-2 text-sm ${
                selectedPageId === page.id
                  ? 'bg-blue-50 text-blue-700 font-medium'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
              style={{ paddingLeft: `${24 + depth * 12}px` }}
            >
              <FileText className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{page.title}</span>
            </button>
          ))}
          {node.children.map((child) => (
            <FolderItem
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedFolderId={selectedFolderId}
              selectedPageId={selectedPageId}
              onSelectFolder={onSelectFolder}
              onSelectPage={onSelectPage}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// WikiPage
// ---------------------------------------------------------------------------

type PanelMode = 'view' | 'edit' | 'create'

export default function WikiPage() {
  const { data: folders, isLoading: foldersLoading } = useFolders()
  const tree = useMemo(() => buildTree(folders ?? []), [folders])

  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null)
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null)
  const [panelMode, setPanelMode] = useState<PanelMode>('view')

  const { data: selectedPage } = usePage(selectedPageId ?? '')

  function handleSelectFolder(id: string) {
    setSelectedFolderId(id)
    setSelectedPageId(null)
    setPanelMode('view')
  }

  function handleSelectPage(id: string) {
    setSelectedPageId(id)
    setPanelMode('view')
  }

  function handleNewPage() {
    if (!selectedFolderId) return
    setSelectedPageId(null)
    setPanelMode('create')
  }

  function handleEditorClose(savedPageId?: string) {
    if (savedPageId) {
      setSelectedPageId(savedPageId)
      setPanelMode('view')
    } else {
      setPanelMode(selectedPageId ? 'view' : 'view')
    }
  }

  function handlePageDeleted() {
    setSelectedPageId(null)
    setPanelMode('view')
  }

  return (
    <div className="flex h-full gap-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Sidebar */}
      <aside className="flex w-56 shrink-0 flex-col border-r border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Pages
          </span>
          <button
            onClick={handleNewPage}
            disabled={!selectedFolderId}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-30"
            title={selectedFolderId ? 'New page in selected folder' : 'Select a folder first'}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-2 px-1">
          {foldersLoading ? (
            <div className="flex items-center justify-center py-8 text-slate-300">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : tree.length === 0 ? (
            <p className="px-3 py-4 text-xs text-slate-400">No folders yet.</p>
          ) : (
            tree.map((node) => (
              <FolderItem
                key={node.id}
                node={node}
                depth={0}
                selectedFolderId={selectedFolderId}
                selectedPageId={selectedPageId}
                onSelectFolder={handleSelectFolder}
                onSelectPage={handleSelectPage}
              />
            ))
          )}
        </nav>
      </aside>

      {/* Main panel */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {panelMode === 'create' && selectedFolderId ? (
          <PageEditor folderId={selectedFolderId} onClose={handleEditorClose} />
        ) : panelMode === 'edit' && selectedPage && selectedFolderId ? (
          <PageEditor
            folderId={selectedFolderId}
            page={selectedPage}
            onClose={handleEditorClose}
          />
        ) : selectedPage ? (
          <PageViewer
            page={selectedPage}
            folderId={selectedPage.folderId}
            onEdit={() => setPanelMode('edit')}
            onDeleted={handlePageDeleted}
          />
        ) : (
          <div className="flex flex-1 items-center justify-center text-slate-400">
            <div className="text-center">
              <FileText className="mx-auto mb-3 h-10 w-10 opacity-30" />
              <p className="text-sm">
                {selectedFolderId
                  ? 'Select a page or click + to create one'
                  : 'Select a folder to get started'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
