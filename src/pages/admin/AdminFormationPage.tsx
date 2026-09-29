import React, { useState, useEffect } from 'react';
import { Formation } from '../../types/game';
import { formationService } from '../../services/formationService';
import { DataTable } from '../../components/admin/DataTable';
import { Modal } from '../../components/common/Modal';
import { VisualFormationEditor } from '../../components/admin/VisualFormationEditor';
import { Toast } from '../../components/common/Toast';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Edit2, Trash2, LayoutGrid } from 'lucide-react';

export const AdminFormationPage: React.FC = () => {
  const [formations, setFormations] = useState<Formation[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingFormation, setEditingFormation] = useState<Formation | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadData = async () => {
    const data = await formationService.getFormations();
    setFormations(data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setEditingFormation(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (f: Formation) => {
    setEditingFormation(f);
    setIsModalOpen(true);
  };

  const handleSave = async (formationData: Omit<Formation, 'id'> | Formation) => {
    if ('id' in formationData && formationData.id) {
      await formationService.updateFormation(formationData.id, formationData);
      setToastMessage('Formasi berhasil diperbarui!');
    } else {
      await formationService.addFormation(formationData);
      setToastMessage('Formasi baru berhasil dibuat!');
    }
    setIsModalOpen(false);
    loadData();
  };

  const handleDelete = async () => {
    if (deleteId) {
      await formationService.deleteFormation(deleteId);
      setToastMessage('Formasi telah dihapus.');
      setDeleteId(null);
      loadData();
    }
  };

  const columns = [
    {
      header: 'NAMA FORMASI',
      accessor: (f: Formation) => (
        <div>
          <span className="font-extrabold text-white block text-sm">{f.name}</span>
          <span className="text-xs text-slate-400 max-w-sm line-clamp-1">{f.description}</span>
        </div>
      )
    },
    {
      header: 'JUMLAH POSISI SLOT',
      accessor: (f: Formation) => (
        <span className="px-3 py-1 bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 rounded-lg text-xs font-bold inline-flex items-center gap-1.5">
          <LayoutGrid size={14} />
          {f.positions.length} Slot Posisi
        </span>
      )
    },
    {
      header: 'STATUS',
      accessor: (f: Formation) => (
        <span className={`px-2.5 py-0.5 rounded text-xs font-bold uppercase ${f.active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-500/20 text-slate-400'}`}>
          {f.active ? 'Aktif' : 'Non-aktif'}
        </span>
      )
    },
    {
      header: 'AKSI',
      accessor: (f: Formation) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenEdit(f)}
            className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => setDeleteId(f.id)}
            className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl"
          >
            <Trash2 size={16} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 p-6">
      <DataTable
        data={formations}
        columns={columns}
        searchPlaceholder="Cari formasi..."
        searchFilter={(f, query) =>
          f.name.toLowerCase().includes(query.toLowerCase()) ||
          f.description.toLowerCase().includes(query.toLowerCase())
        }
        onAdd={handleOpenAdd}
        addLabel="+ BUAT FORMASI BARU"
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingFormation ? 'EDIT FORMASI (VISUAL CANVAS)' : 'BUAT FORMASI BARU'}
        maxWidth="xl"
      >
        <VisualFormationEditor
          initialFormation={editingFormation}
          onSave={handleSave}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        title="Hapus Formasi?"
        message="Apakah Anda yakin ingin menghapus rancangan formasi ini secara permanen?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
};
