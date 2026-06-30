import { useState, useEffect } from 'react';
import { Search, Plus, Calendar, Activity, Milk, Scale, Eye, Sparkles, AlertCircle, X, Edit2, Trash2 } from 'lucide-react';
import { getAnimals, createAnimal, updateAnimal, deleteAnimal } from '../services/animalService';
import type { Animal } from '../services/animalService';

export default function AnimalProfile() {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState<'All' | 'Cow' | 'Buffalo'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Healthy' | 'Monitoring' | 'Under Treatment'>('All');

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState<Animal | null>(null);
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);

  // New/Edit Animal Form Fields
  const [newName, setNewName] = useState('');
  const [newId, setNewId] = useState('');
  const [newSpecies, setNewSpecies] = useState<'Cow' | 'Buffalo'>('Cow');
  const [newBreed, setNewBreed] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newWeight, setNewWeight] = useState('');
  const [newYield, setNewYield] = useState('');
  const [newLactation, setNewLactation] = useState('');
  const [newNextVacDate, setNewNextVacDate] = useState('');
  const [newNextDewormDate, setNewNextDewormDate] = useState('');

  // Load animals on mount
  useEffect(() => {
    fetchAnimals();
  }, []);

  const fetchAnimals = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAnimals();
      setAnimals(data);
    } catch (err) {
      console.error('Error fetching animals:', err);
      setError('Failed to load animal profiles. Please verify the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setNewName('');
    setNewId('');
    setNewBreed('');
    setNewAge('');
    setNewWeight('');
    setNewYield('');
    setNewLactation('');
    setNewNextVacDate('');
    setNewNextDewormDate('');
  };

  const handleAddAnimal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newId) return;

    try {
      const newAnimal = await createAnimal({
        id: newId,
        name: newName,
        species: newSpecies,
        breed: newBreed || 'Crossbred',
        age: parseFloat(newAge) || 3.0,
        weight: parseFloat(newWeight) || 450,
        milkYield: parseFloat(newYield) || 12,
        healthStatus: 'Healthy',
        lactationCycle: parseInt(newLactation) || 1,
        lastVetVisit: new Date().toISOString().split('T')[0],
        nextVaccinationDate: newNextVacDate || undefined,
        nextDewormingDate: newNextDewormDate || undefined,
      });

      setAnimals([newAnimal, ...animals]);
      clearForm();
      setShowAddModal(false);
    } catch (err: any) {
      console.error('Error registering animal:', err);
      alert(err.response?.data?.error || 'Failed to register animal. Make sure Tag ID is unique.');
    }
  };

  const handleEditStart = (animal: Animal) => {
    setEditingAnimal(animal);
    setNewName(animal.name);
    setNewId(animal.id);
    setNewSpecies(animal.species);
    setNewBreed(animal.breed);
    setNewAge(animal.age.toString());
    setNewWeight(animal.weight.toString());
    setNewYield(animal.milkYield.toString());
    setNewLactation(animal.lactationCycle.toString());
    setNewNextVacDate(animal.nextVaccinationDate);
    setNewNextDewormDate(animal.nextDewormingDate);
    setShowEditModal(true);
  };

  const handleEditAnimal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAnimal || !newName) return;

    try {
      const updated = await updateAnimal(editingAnimal.id, {
        name: newName,
        species: newSpecies,
        breed: newBreed || 'Crossbred',
        age: parseFloat(newAge) || 3.0,
        weight: parseFloat(newWeight) || 450,
        milkYield: parseFloat(newYield) || 12,
        lactationCycle: parseInt(newLactation) || 1,
        nextVaccinationDate: newNextVacDate,
        nextDewormingDate: newNextDewormDate,
      });

      setAnimals(animals.map(a => a.id === editingAnimal.id ? updated : a));
      setEditingAnimal(null);
      clearForm();
      setShowEditModal(false);
    } catch (err: any) {
      console.error('Error updating animal:', err);
      alert(err.response?.data?.error || 'Failed to update animal details.');
    }
  };

  const handleDeleteAnimal = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this animal profile? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteAnimal(id);
      setAnimals(animals.filter(a => a.id !== id));
      if (selectedAnimal?.id === id) {
        setSelectedAnimal(null);
      }
    } catch (err) {
      console.error('Error deleting animal:', err);
      alert('Failed to delete animal profile.');
    }
  };

  /**
   * Helper that calculates status based on next vaccination and deworming dates
   * relative to the project context current date (June 26, 2026).
   */
  const getReminderStatus = (nextVac: string, nextDeworm: string) => {
    const today = new Date('2026-06-26');
    const vacDate = new Date(nextVac);
    const dewormDate = new Date(nextDeworm);

    const diffVac = Math.ceil((vacDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
    const diffDeworm = Math.ceil((dewormDate.getTime() - today.getTime()) / (1000 * 3600 * 24));

    const isVacOverdue = diffVac < 0;
    const isDewormOverdue = diffDeworm < 0;

    const isVacDueSoon = diffVac >= 0 && diffVac <= 14;
    const isDewormDueSoon = diffDeworm >= 0 && diffDeworm <= 14;

    if (isVacOverdue || isDewormOverdue) {
      return { label: '🔴 Overdue', color: 'red' };
    }
    if (isVacDueSoon || isDewormDueSoon) {
      return { label: '🟡 Due Soon', color: 'amber' };
    }
    return { label: '🟢 Normal', color: 'emerald' };
  };

  const filteredAnimals = animals.filter(animal => {
    const matchesSearch = animal.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          animal.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          animal.breed.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSpecies = speciesFilter === 'All' || animal.species === speciesFilter;
    const matchesStatus = statusFilter === 'All' || animal.healthStatus === statusFilter;

    return matchesSearch && matchesSpecies && matchesStatus;
  });

  return (
    <div className="space-y-6 pb-12 fade-in">
      {/* Top action bar: Search, filters, add cattle */}
      <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Search box */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4.5 h-4.5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search Tag ID, name, breed..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-brand-500"
            />
          </div>

          {/* Species selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-slate-400 font-semibold uppercase whitespace-nowrap">Species:</span>
            <select 
              value={speciesFilter} 
              onChange={(e) => setSpeciesFilter(e.target.value as any)}
              className="w-full border border-slate-200 rounded-2xl px-3 py-2.5 text-xs bg-white focus:outline-none focus:border-brand-500"
            >
              <option value="All">All Cattle</option>
              <option value="Cow">Cows</option>
              <option value="Buffalo">Buffaloes</option>
            </select>
          </div>

          {/* Health selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-slate-400 font-semibold uppercase whitespace-nowrap">Health:</span>
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full border border-slate-200 rounded-2xl px-3 py-2.5 text-xs bg-white focus:outline-none focus:border-brand-500"
            >
              <option value="All">All Health Status</option>
              <option value="Healthy">Healthy</option>
              <option value="Monitoring">Monitoring</option>
              <option value="Under Treatment">Under Treatment</option>
            </select>
          </div>
        </div>

        <button 
          onClick={() => {
            clearForm();
            setShowAddModal(true);
          }}
          className="bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs px-4 py-3 rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Register Animal
        </button>
      </div>

      {/* Grid of livestock / Loading / Error states */}
      {loading ? (
        <div className="bg-white border border-slate-100 rounded-3xl p-12 shadow-xs text-center space-y-4">
          <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-500 text-sm">Loading animal profiles...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-100 rounded-3xl p-12 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
          <h3 className="text-lg font-bold text-red-950">Connection Failure</h3>
          <p className="text-red-700 text-sm max-w-sm mx-auto">{error}</p>
          <button 
            onClick={fetchAnimals}
            className="bg-red-700 hover:bg-red-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer"
          >
            Retry Fetching
          </button>
        </div>
      ) : filteredAnimals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAnimals.map((animal) => (
            <div key={animal.id} className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs flex flex-col justify-between transition-all hover:scale-[1.01] hover:shadow-md relative overflow-hidden group">
              {/* Subtle top indicator bar based on health */}
              <div className={`absolute top-0 left-0 w-full h-1.5 ${
                animal.healthStatus === 'Healthy' ? 'bg-emerald-500' :
                animal.healthStatus === 'Monitoring' ? 'bg-amber-400' : 'bg-red-500'
              }`}></div>

              <div className="space-y-4">
                {/* Header: Name and ID */}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-1.5">
                      {animal.name}
                      <span className="text-[10px] text-slate-400 font-bold bg-slate-100 px-2 py-0.5 rounded-full uppercase">
                        {animal.species}
                      </span>
                    </h3>
                    <span className="text-xs text-slate-400 font-medium">Tag ID: {animal.id}</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    animal.healthStatus === 'Healthy' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                    animal.healthStatus === 'Monitoring' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                    'bg-red-50 text-red-700 border border-red-100'
                  }`}>
                    {animal.healthStatus}
                  </span>
                </div>

                {/* Specs List */}
                <div className="grid grid-cols-2 gap-4 border-y border-slate-50 py-3.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-brand-600" />
                    <span>Breed: <strong>{animal.breed}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-brand-600" />
                    <span>Age: <strong>{animal.age} yrs</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Scale className="w-4 h-4 text-brand-600" />
                    <span>Weight: <strong>{animal.weight} kg</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Milk className="w-4 h-4 text-brand-600" />
                    <span>Yield: <strong>{animal.milkYield} L/d</strong></span>
                  </div>
                </div>

                {/* Vaccination & Deworming Indicators */}
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 text-xs space-y-2 mt-2">
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100 pb-1 mb-1">
                    <span>Medical Schedule</span>
                    {(() => {
                      const status = getReminderStatus(animal.nextVaccinationDate, animal.nextDewormingDate);
                      return (
                        <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-sm ${
                          status.color === 'red' ? 'bg-red-50 text-red-700 border border-red-100' :
                          status.color === 'amber' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 
                          'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        }`}>
                          {status.label}
                        </span>
                      );
                    })()}
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Next Vaccine:</span>
                    <strong className="text-slate-800">{animal.nextVaccinationDate}</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Next Deworming:</span>
                    <strong className="text-slate-800">{animal.nextDewormingDate}</strong>
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="flex items-center justify-between pt-4 mt-2">
                <span className="text-[10px] text-slate-400 font-medium">
                  Last Vet: {animal.lastVetVisit}
                </span>
                <div className="flex items-center gap-1.5">
                  <button 
                    onClick={() => handleEditStart(animal)}
                    className="text-slate-400 hover:text-brand-700 p-1.5 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                    title="Edit Animal Details"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => handleDeleteAnimal(animal.id)}
                    className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                    title="Delete Animal"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => setSelectedAnimal(animal)}
                    className="bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    View History
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-3xl p-12 shadow-xs text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900">No Cattle Found</h3>
          <p className="text-slate-500 text-sm max-w-sm mx-auto">
            We couldn't find any animals matching your filter. Try adjusting your search term or register a new cattle.
          </p>
          <button 
            onClick={() => {
              clearForm();
              setShowAddModal(true);
            }}
            className="bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer"
          >
            Register First Animal
          </button>
        </div>
      )}

      {/* Add Animal Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 max-w-lg w-full shadow-2xl my-8">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Register New Cattle</h3>
              <button 
                onClick={() => setShowAddModal(false)} 
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddAnimal} className="space-y-4 pt-4 text-xs font-semibold text-slate-700">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Animal Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Ganga"
                    value={newName} 
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                    required 
                  />
                </div>
                <div>
                  <label className="block mb-1">Tag ID</label>
                  <input 
                    type="text" 
                    placeholder="e.g. PM-106"
                    value={newId} 
                    onChange={(e) => setNewId(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                    required 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Species</label>
                  <select 
                    value={newSpecies} 
                    onChange={(e) => setNewSpecies(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-white font-normal focus:outline-none focus:border-brand-500"
                  >
                    <option value="Cow">Cow</option>
                    <option value="Buffalo">Buffalo</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1">Breed</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Sahiwal / HF"
                    value={newBreed} 
                    onChange={(e) => setNewBreed(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Age (Years)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    placeholder="e.g. 4.5"
                    value={newAge} 
                    onChange={(e) => setNewAge(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                  />
                </div>
                <div>
                  <label className="block mb-1">Weight (Kg)</label>
                  <input 
                    type="number" 
                    placeholder="e.g. 480"
                    value={newWeight} 
                    onChange={(e) => setNewWeight(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Milk Yield (Liters/Day)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    placeholder="e.g. 15.0"
                    value={newYield} 
                    onChange={(e) => setNewYield(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                  />
                </div>
                <div>
                  <label className="block mb-1">Lactation Cycle Number</label>
                  <input 
                    type="number" 
                    placeholder="e.g. 2"
                    value={newLactation} 
                    onChange={(e) => setNewLactation(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Next Vaccination Date</label>
                  <input 
                    type="date" 
                    value={newNextVacDate} 
                    onChange={(e) => setNewNextVacDate(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                  />
                </div>
                <div>
                  <label className="block mb-1">Next Deworming Date</label>
                  <input 
                    type="date" 
                    value={newNextDewormDate} 
                    onChange={(e) => setNewNextDewormDate(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="border border-slate-200 hover:bg-slate-50 text-slate-600 px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="bg-brand-700 hover:bg-brand-800 text-white px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  Save Registry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Animal Modal */}
      {showEditModal && editingAnimal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 max-w-lg w-full shadow-2xl my-8">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Edit Animal Details</h3>
              <button 
                onClick={() => {
                  setShowEditModal(false);
                  setEditingAnimal(null);
                }} 
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditAnimal} className="space-y-4 pt-4 text-xs font-semibold text-slate-700">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Animal Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Ganga"
                    value={newName} 
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                    required 
                  />
                </div>
                <div>
                  <label className="block mb-1">Tag ID</label>
                  <input 
                    type="text" 
                    placeholder="e.g. PM-106"
                    value={newId} 
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal bg-slate-50 text-slate-400 cursor-not-allowed" 
                    required 
                    disabled={true}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Species</label>
                  <select 
                    value={newSpecies} 
                    onChange={(e) => setNewSpecies(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-white font-normal focus:outline-none focus:border-brand-500"
                  >
                    <option value="Cow">Cow</option>
                    <option value="Buffalo">Buffalo</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1">Breed</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Sahiwal / HF"
                    value={newBreed} 
                    onChange={(e) => setNewBreed(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Age (Years)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    placeholder="e.g. 4.5"
                    value={newAge} 
                    onChange={(e) => setNewAge(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                  />
                </div>
                <div>
                  <label className="block mb-1">Weight (Kg)</label>
                  <input 
                    type="number" 
                    placeholder="e.g. 480"
                    value={newWeight} 
                    onChange={(e) => setNewWeight(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Milk Yield (Liters/Day)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    placeholder="e.g. 15.0"
                    value={newYield} 
                    onChange={(e) => setNewYield(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                  />
                </div>
                <div>
                  <label className="block mb-1">Lactation Cycle Number</label>
                  <input 
                    type="number" 
                    placeholder="e.g. 2"
                    value={newLactation} 
                    onChange={(e) => setNewLactation(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Next Vaccination Date</label>
                  <input 
                    type="date" 
                    value={newNextVacDate} 
                    onChange={(e) => setNewNextVacDate(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                  />
                </div>
                <div>
                  <label className="block mb-1">Next Deworming Date</label>
                  <input 
                    type="date" 
                    value={newNextDewormDate} 
                    onChange={(e) => setNewNextDewormDate(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-normal focus:outline-none focus:border-brand-500" 
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingAnimal(null);
                  }}
                  className="border border-slate-200 hover:bg-slate-50 text-slate-600 px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="bg-brand-700 hover:bg-brand-800 text-white px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  Update Registry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Detail Modal */}
      {selectedAnimal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 max-w-lg w-full shadow-2xl my-8 space-y-6">
            <div className="flex justify-between items-start pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  {selectedAnimal.name} History & Records
                  <span className="text-[10px] text-slate-500 font-bold bg-slate-100 px-2 py-0.5 rounded-full uppercase">
                    {selectedAnimal.species}
                  </span>
                </h3>
                <span className="text-xs text-slate-400">Tag: {selectedAnimal.id} • Breed: {selectedAnimal.breed}</span>
              </div>
              <button 
                onClick={() => setSelectedAnimal(null)} 
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Lactation Curve, nutrition data, health history */}
            <div className="space-y-4">
              <div className="bg-brand-50 border border-brand-100 rounded-2xl p-4 space-y-2">
                <h4 className="font-bold text-brand-900 text-xs flex items-center gap-1.5">
                  <Activity className="w-4 h-4" />
                  AI Production Insights
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Currently on lactation cycle **#{selectedAnimal.lactationCycle}**. Projections suggest peak lactation will be reached in 2 weeks. Daily production of **{selectedAnimal.milkYield}L** is +12% above breed baseline.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-1">
                  <span className="text-slate-400 font-medium block">Nutrition Formula</span>
                  <p className="text-slate-800 font-bold">25kg Green + 4kg Dry</p>
                  <p className="text-slate-500 text-[10px]">Concentrate: {selectedAnimal.milkYield * 0.4} kg/day</p>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-1">
                  <span className="text-slate-400 font-medium block">Health Status</span>
                  <span className={`inline-block font-extrabold mt-0.5 ${
                    selectedAnimal.healthStatus === 'Healthy' ? 'text-emerald-600' :
                    selectedAnimal.healthStatus === 'Monitoring' ? 'text-amber-600' : 'text-red-600'
                  }`}>{selectedAnimal.healthStatus}</span>
                  <p className="text-slate-500 text-[10px]">Last Vet: {selectedAnimal.lastVetVisit}</p>
                </div>
              </div>

              {/* Vaccine log list */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-xs">Vaccination & Breeding History</h4>
                <div className="border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-50 text-[11px]">
                  {[
                    { type: 'Vaccine', details: 'Foot-and-Mouth Disease (FMD)', date: 'June 10, 2026', vet: 'Dr. Verma' },
                    { type: 'Calving', details: 'Healthy calf born (Female)', date: 'April 05, 2026', vet: 'Self' },
                    { type: 'Deworming', details: 'Albendazole Dose', date: 'March 12, 2026', vet: 'Dr. Verma' }
                  ].map((log, i) => (
                    <div key={i} className="flex justify-between items-center p-3 hover:bg-slate-50/50">
                      <div>
                        <span className="font-bold text-slate-800">{log.details}</span>
                        <span className="text-slate-400 text-[9px] block">Administered: {log.vet}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500">{log.date}</span>
                        <span className="bg-slate-100 text-slate-600 text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-sm block w-max ml-auto mt-0.5">{log.type}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button 
                onClick={() => setSelectedAnimal(null)}
                className="bg-brand-900 text-white font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer"
              >
                Close Records
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
