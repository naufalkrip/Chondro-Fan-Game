import React, { useState, useEffect } from 'react';
import { Player } from '../../types/game';
import { playerService } from '../../services/playerService';
import { DataTable } from '../../components/admin/DataTable';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Button } from '../../components/common/Button';
import { Toast } from '../../components/common/Toast';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Edit2, Trash2, Save, Image } from 'lucide-react';

export const AdminPlayerPage: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState<string>('');
  const [photo, setPhoto] = useState<string>('');
  const [division, setDivision] = useState<Player['division']>('Brass');
  const [section, setSection] = useState<Player['section']>('Trumpet');
  const [year, setYear] = useState<string>('2023');
  const [clue, setClue] = useState<string>('');
  const [active, setActive] = useState<boolean>(true);

  const loadData = async () => {
    const data = await playerService.getPlayers();
    setPlayers(data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setEditingPlayer(null);
    setName('');
    setPhoto('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80');
    setDivision('Brass');
    setSection('Trumpet');
    setYear('2023');
    setClue('');
    setActive(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Player) => {
    setEditingPlayer(p);
    setName(p.name);
    setPhoto(p.photo);
    setDivision(p.division);
    setSection(p.section);
    setYear(p.year);
    setClue(p.clue);
    setActive(p.active);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      photo,
      division,
      section,
      year,
      clue,
      active
    };

    if (editingPlayer) {
      await playerService.updatePlayer(editingPlayer.id, payload);
      setToastMessage('Data pemain berhasil diperbarui!');
    } else {
      await playerService.addPlayer(payload);
      setToastMessage('Pemain baru berhasil ditambahkan!');
    }

    setIsModalOpen(false);
    loadData();
  };

  const handleDelete = async () => {
    if (deleteId) {
      await playerService.deletePlayer(deleteId);
      setToastMessage('Pemain telah dihapus dari database.');
      setDeleteId(null);
      loadData();
    }
  };

  const columns = [
    {
      header: 'FOTO & NAMA',
      accessor: (p: Player) => (
        <div className="flex items-center gap-3">
          <img src={p.photo} alt={p.name} className="w-10 h-10 rounded-full object-cover border border-white/20" />
          <div>
            <span className="font-extrabold text-white block text-sm">{p.name}</span>
            <span className="text-[10px] text-slate-400">Angkatan {p.year}</span>
          </div>
        </div>
      )
    },
    {
      header: 'DIVISI & SEKSI',
      accessor: (p: Player) => (
        <div className="space-y-0.5">
          <span className="px-2.5 py-0.5 bg-chondro-red/20 text-chondro-red border border-chondro-red/30 rounded text-xs font-bold block w-fit">
            {p.division}
          </span>
          <span className="text-xs text-slate-300 font-medium block">{p.section}</span>
        </div>
      )
    },
    {
      header: 'CLUE / BIO',
      accessor: (p: Player) => (
        <span className="text-xs text-slate-300 max-w-xs line-clamp-2">{p.clue || '-'}</span>
      )
    },
    {
      header: 'AKSI',
      accessor: (p: Player) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenEdit(p)}
            className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => setDeleteId(p.id)}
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
        data={players}
        columns={columns}
        searchPlaceholder="Cari pemain..."
        searchFilter={(p, query) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.division.toLowerCase().includes(query.toLowerCase()) ||
          p.section.toLowerCase().includes(query.toLowerCase())
        }
        onAdd={handleOpenAdd}
        addLabel="+ TAMBAH PEMAIN"
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingPlayer ? 'EDIT DATA PEMAIN' : 'TAMBAH PEMAIN BARU'}
        maxWidth="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="NAMA LENGKAP PEMAIN"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />

          <Input
            label="URL FOTO PEMAIN"
            value={photo}
            onChange={e => setPhoto(e.target.value)}
            icon={<Image size={16} />}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="DIVISI"
              value={division}
              onChange={e => setDivision(e.target.value as Player['division'])}
              options={[
                { value: 'Brass', label: 'Brass' },
                { value: 'Percussion', label: 'Percussion' },
                { value: 'Color Guard', label: 'Color Guard' },
                { value: 'Pit Instrument', label: 'Pit Instrument' },
                { value: 'Field Commander', label: 'Field Commander' }
              ]}
            />
            <Input
              label="SEKSI ALAT"
              value={section}
              onChange={e => setSection(e.target.value as Player['section'])}
              placeholder="Trumpet / Snare / Flag..."
              required
            />
          </div>

          <Input
            label="ANGKATAN / TAHUN"
            value={year}
            onChange={e => setYear(e.target.value)}
          />

          <Input
            label="PETUNJUK CLUE PEMAIN"
            value={clue}
            onChange={e => setClue(e.target.value)}
            placeholder="Khas atau prestasi solo pemain..."
          />

          <div className="flex gap-3 pt-4 border-t border-white/10">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} className="flex-1">
              Batal
            </Button>
            <Button type="submit" variant="gold" icon={<Save size={18} />} className="flex-1">
              Simpan Pemain
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        title="Hapus Pemain?"
        message="Apakah Anda yakin ingin menghapus data pemain ini dari database game?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
};
