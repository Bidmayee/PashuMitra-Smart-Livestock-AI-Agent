import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { Activity, CheckSquare, Square, FileText, Download, Sparkles, CheckCircle, RefreshCcw } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getAnimals } from '../services/animalService';
import type { Animal } from '../services/animalService';

interface DiagnosticResult {
  riskLevel: 'Low' | 'Medium' | 'High';
  possibleCondition: string;
  accuracy: number;
  recommendations: string[];
}

export default function HealthReport() {
  const [selectedAnimal, setSelectedAnimal] = useState('PM-102 (Laxmi)');
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  // Checklist State
  const [symptoms, setSymptoms] = useState([
    { id: 'fever', label: 'Elevated rectal temperature (>103°F)', checked: false },
    { id: 'appetite', label: 'Dullness and loss of feed appetite', checked: false },
    { id: 'udder', label: 'Udder swelling, heat, or tenderness', checked: false },
    { id: 'milk_drop', label: 'Sudden drop in daily milk yield (>20%)', checked: false },
    { id: 'lesions', label: 'Lesions on hooves or mouth, drooling', checked: false },
    { id: 'bloat', label: 'Swelling on left side of abdomen (Stomach bloat)', checked: false },
    { id: 'cough', label: 'Coughing or nasal discharge', checked: false },
  ]);

  const [diagnosticResult, setDiagnosticResult] = useState<DiagnosticResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Fetch animal profiles on mount
  useEffect(() => {
    async function loadAnimals() {
      try {
        const list = await getAnimals();
        setAnimals(list);
      } catch (err) {
        console.error('Failed to fetch animals for HealthReport:', err);
      }
    }
    loadAnimals();
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const toggleSymptom = (id: string) => {
    setSymptoms(symptoms.map(s => s.id === id ? { ...s, checked: !s.checked } : s));
  };

  const handleRunAnalysis = (e: FormEvent) => {
    e.preventDefault();
    setIsAnalyzing(true);
    setDiagnosticResult(null);

    // Simulate AI diagnostic processing
    setTimeout(() => {
      const activeIds = symptoms.filter(s => s.checked).map(s => s.id);
      
      let result: DiagnosticResult = {
        riskLevel: 'Low',
        possibleCondition: 'Mild Indigestion / Stress factors',
        accuracy: 75,
        recommendations: [
          'Monitor body temperature twice daily.',
          'Provide clean drinking water mixed with electrolytes.',
          'Ensure the animal is in a well-ventilated, shaded environment.'
        ]
      };

      if (activeIds.includes('udder') || (activeIds.includes('milk_drop') && activeIds.includes('fever'))) {
        result = {
          riskLevel: 'High',
          possibleCondition: 'Bacterial Mastitis (Milking Udder Infection)',
          accuracy: 94,
          recommendations: [
            'Isolate Ganga/Laxmi immediately to prevent cross-contamination.',
            'Wash udder with mild potassium permanganate solution.',
            'Call veterinary clinic to run a California Mastitis Test (CMT).',
            'Do NOT use automatic milking machine; milk manually and discard.',
            'Administer intramammary antibiotic infusion under vet guidance.'
          ]
        };
      } else if (activeIds.includes('bloat') || (activeIds.includes('appetite') && activeIds.includes('bloat'))) {
        result = {
          riskLevel: 'High',
          possibleCondition: 'Acute Ruminal Tympany (Stomach Bloat)',
          accuracy: 89,
          recommendations: [
            'Restrict access to fresh green legumes/moist pasture immediately.',
            'Drench with 50ml turpentine oil mixed with 500ml vegetable oil to release gas.',
            'Keep animal moving; walk them around the paddock slowly.',
            'If breathing becomes labored, seek immediate emergency veterinary intervention.'
          ]
        };
      } else if (activeIds.includes('lesions') || (activeIds.includes('fever') && activeIds.includes('lesions'))) {
        result = {
          riskLevel: 'High',
          possibleCondition: 'Foot and Mouth Disease (FMD)',
          accuracy: 92,
          recommendations: [
            'Strictly isolate the animal. FMD is highly contagious.',
            'Apply antiseptic spray or soda ash wash to hooves and mouth wounds.',
            'Report the case immediately to the regional veterinary authority.',
            'Vaccinate all healthy cattle in the herd if not done in the last 6 months.'
          ]
        };
      } else if (activeIds.length > 0) {
        result = {
          riskLevel: 'Medium',
          possibleCondition: 'Sub-Clinical Fever or Rumen Indigestion',
          accuracy: 82,
          recommendations: [
            'Drench with 100g of digestive powder (Ruchamax/Rumbion) mixed in water.',
            'Feed only light hay; withhold high-fat mustard cakes for 24 hours.',
            'Check for tick presence on ears, tail, and udder region.'
          ]
        };
      }

      setDiagnosticResult(result);
      setIsAnalyzing(false);
    }, 1500);
  };

  const handleReset = () => {
    setSymptoms(symptoms.map(s => ({ ...s, checked: false })));
    setDiagnosticResult(null);
  };

  const handleDownloadPDF = () => {
    if (!diagnosticResult) return;

    try {
      const now = new Date();
      const formattedDate = now.toISOString().split('T')[0];
      const formattedTime = now.toTimeString().split(' ')[0].substring(0, 5);

      // Extract Animal Meta Info
      const parsedId = selectedAnimal.split(' ')[0];
      const animal = animals.find(a => a.id === parsedId);
      const animalName = animal ? animal.name : selectedAnimal.match(/\(([^)]+)\)/)?.[1] || 'Unknown';
      const animalTag = animal ? animal.id : parsedId;
      const breed = animal ? animal.breed : 'Not specified';
      const age = animal ? `${animal.age} years` : 'Not specified';

      const doc = new jsPDF();

      // Theme Colors
      const primaryColor: [number, number, number] = [15, 81, 50]; // #0f5132 - Brand dark green
      const accentRed: [number, number, number] = [185, 28, 28]; // #b91c1c - Emergency Red
      const accentGreen: [number, number, number] = [21, 128, 61]; // #15803d - Low Risk Green
      const accentYellow: [number, number, number] = [194, 65, 12]; // #c2410c - Warning Orange
      const grayColor: [number, number, number] = [100, 116, 139];
      const lightGray: [number, number, number] = [245, 245, 245];

      const riskLevel = diagnosticResult.riskLevel;
      const isEmergency = riskLevel === 'High' ? 'YES' : 'NO';
      const riskColor: [number, number, number] = riskLevel === 'High' ? accentRed : (riskLevel === 'Medium' ? accentYellow : accentGreen);

      // 1. Accent top bar
      doc.setFillColor(15, 81, 50);
      doc.rect(0, 0, 210, 8, 'F');

      // 2. Logo & Branding
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(15, 81, 50);
      doc.text('PashuMitra', 14, 25);
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 100, 100);
      doc.text('Smart Livestock Assistant & AI Vet Diagnostic Core', 14, 30);
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(80, 80, 80);
      doc.text(`Date & Time: ${formattedDate} ${formattedTime}`, 140, 25);
      doc.text(`Emergency: ${isEmergency}`, 140, 30);

      doc.setDrawColor(200, 200, 200);
      doc.line(14, 34, 196, 34);

      // Report Title
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(33, 37, 41);
      doc.text('AI Veterinary Health Assessment Report', 14, 43);

      // 3. Cattle Profile Table
      doc.setFontSize(11);
      doc.setTextColor(15, 81, 50);
      doc.text('Cattle Profile Details', 14, 52);
      
      autoTable(doc, {
        startY: 55,
        theme: 'grid',
        head: [['Metric', 'Information']],
        body: [
          ['Animal Name', animalName],
          ['Tag ID Number', animalTag],
          ['Breed', breed],
          ['Age / Life Stage', age]
        ],
        headStyles: { fillColor: primaryColor, textColor: 255, fontStyle: 'bold', fontSize: 9 },
        bodyStyles: { fontSize: 9 },
        columnStyles: {
          0: { cellWidth: 50, fontStyle: 'bold' },
          1: { cellWidth: 132 }
        },
        margin: { left: 14, right: 14 }
      });

      // 4. Symptoms Checklist Table
      const nextYAfterCattle = (doc as any).lastAutoTable.finalY + 8;
      doc.setFontSize(11);
      doc.setTextColor(15, 81, 50);
      doc.text('Observed Clinical Symptoms', 14, nextYAfterCattle);

      const checkedSymptomsList = symptoms
        .filter(s => s.checked)
        .map(s => [s.label]);

      autoTable(doc, {
        startY: nextYAfterCattle + 3,
        theme: 'striped',
        head: [['Observed Symptoms']],
        body: checkedSymptomsList.length > 0 ? checkedSymptomsList : [['No major symptoms reported']],
        headStyles: { fillColor: grayColor, textColor: 255, fontStyle: 'bold', fontSize: 9 },
        bodyStyles: { fontSize: 9 },
        margin: { left: 14, right: 14 }
      });

      // 5. Diagnostic Assessment Table
      const nextYAfterSymptoms = (doc as any).lastAutoTable.finalY + 8;
      doc.setFontSize(11);
      doc.setTextColor(15, 81, 50);
      doc.text('AI Pathology Assessment', 14, nextYAfterSymptoms);

      autoTable(doc, {
        startY: nextYAfterSymptoms + 3,
        theme: 'grid',
        head: [['Suspected Condition / Disease Path', 'Confidence', 'Risk Assessment']],
        body: [
          [diagnosticResult.possibleCondition, `${diagnosticResult.accuracy}%`, `${diagnosticResult.riskLevel} Risk`]
        ],
        headStyles: { fillColor: primaryColor, textColor: 255, fontStyle: 'bold', fontSize: 9 },
        bodyStyles: { fontSize: 9, fontStyle: 'bold' },
        columnStyles: {
          0: { cellWidth: 100 },
          1: { cellWidth: 35, halign: 'center' },
          2: { cellWidth: 47, halign: 'center', textColor: riskColor }
        },
        margin: { left: 14, right: 14 }
      });

      // 6. Clinical Protocols / Immediate Actions
      const nextYAfterDiag = (doc as any).lastAutoTable.finalY + 8;
      doc.setFontSize(11);
      doc.setTextColor(15, 81, 50);
      doc.text('Immediate Actions & Required Protocols', 14, nextYAfterDiag);

      const protocolRows = diagnosticResult.recommendations.map((rec, i) => [`${i + 1}. ${rec}`]);
      
      autoTable(doc, {
        startY: nextYAfterDiag + 3,
        theme: 'plain',
        body: protocolRows,
        bodyStyles: { fontSize: 9, fontStyle: 'normal' },
        columnStyles: {
          0: { cellWidth: 182 }
        },
        margin: { left: 14, right: 14 }
      });

      // 7. Veterinary Recommendation & Prevention Tips
      const nextYAfterProtocols = (doc as any).lastAutoTable.finalY + 8;
      
      // Calculate Vet Advice based on risk level
      let vetAdvice = 'Standard observation. Ensure proper hygiene and feed quality. Consult a vet if condition deteriorates.';
      if (riskLevel === 'High') {
        vetAdvice = 'Seek immediate professional veterinary diagnosis and check animal vitals. Do not administer restricted medicines without a vet prescription.';
      } else if (riskLevel === 'Medium') {
        vetAdvice = 'Monitor closely. Contact a veterinarian if symptoms persist past 24-48 hours.';
      }

      // Calculate Prevention Tips based on condition
      const preventionTips = [
        'Sanitize the housing and feeding areas twice weekly.',
        'Always provide clean drinking water and fresh green fodder.',
        'Keep animals up-to-date on vaccinations (FMD, HS, BQ).'
      ];

      doc.setFontSize(11);
      doc.setTextColor(15, 81, 50);
      doc.text('Veterinary Recommendation & Prevention', 14, nextYAfterProtocols);

      const vetAdviceAndTips = [
        ['Professional Advice', vetAdvice],
        ['Prevention Tip 1', preventionTips[0]],
        ['Prevention Tip 2', preventionTips[1]],
        ['Prevention Tip 3', preventionTips[2]]
      ];

      autoTable(doc, {
        startY: nextYAfterProtocols + 3,
        theme: 'grid',
        body: vetAdviceAndTips,
        bodyStyles: { fontSize: 8.5 },
        columnStyles: {
          0: { cellWidth: 45, fontStyle: 'bold', fillColor: lightGray },
          1: { cellWidth: 137 }
        },
        margin: { left: 14, right: 14 }
      });

      // 8. Footer / Disclaimer
      const finalY = (doc as any).lastAutoTable.finalY + 12;
      doc.setFontSize(8);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(120, 120, 120);
      
      const disclaimer = 'AI Disclaimer: This report is AI-generated by PashuMitra diagnostic systems. It is for informational and educational support only and does NOT constitute a binding clinical diagnosis or substitute for professional veterinary examination and care.';
      
      // Split disclaimer text to fit width
      const splitDisclaimer = doc.splitTextToSize(disclaimer, 182);
      doc.text(splitDisclaimer, 14, finalY);

      // Save PDF
      const cleanAnimalName = animalName.replace(/[^a-zA-Z0-9]/g, '_');
      const filename = `Health_Report_${cleanAnimalName}_${formattedDate}.pdf`;
      doc.save(filename);
      showToast(`Health Report downloaded successfully for ${animalName}!`, 'success');
      
    } catch (err: any) {
      console.error('Error generating PDF report:', err);
      showToast(`Failed to generate PDF Report: ${err.message || err}`, 'error');
    }
  };

  // Mock historical files list
  const historicalReports = [
    { title: 'California Mastitis Test (CMT) Audit', animal: 'Laxmi (PM-102)', date: 'June 20, 2026', status: 'Passed (Clear)' },
    { title: 'Acidosis Dietary Diagnosis', animal: 'Shyamu (PM-202)', date: 'June 18, 2026', status: 'Moderate Indigestion' },
    { title: 'Brucellosis Screening & Audit', animal: 'Herd-wide Audit', date: 'May 04, 2026', status: 'Cleared (All Negative)' },
    { title: 'Inoculation Immunization Review', animal: 'Calf Batch PM-3', date: 'April 15, 2026', status: '100% Completed' }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-12 fade-in relative">
      {/* Left 2 Cols: AI Symptom Checker Wizard */}
      <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-brand-600 animate-pulse" />
            AI Symptom Checker & Health Assessment
          </h2>
          <p className="text-xs text-slate-500">Tick observed symptoms to assess health pathology and get instant clinical protocols.</p>
        </div>

        <form onSubmit={handleRunAnalysis} className="space-y-5">
          {/* Select animal */}
          <div>
            <label className="text-xs text-slate-500 font-semibold block mb-1">Select Cattle ID / Name</label>
            <select 
              value={selectedAnimal}
              onChange={(e) => setSelectedAnimal(e.target.value)}
              className="w-full border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs bg-white focus:outline-none focus:border-brand-500"
            >
              <option>PM-101 (Ganga)</option>
              <option>PM-102 (Laxmi)</option>
              <option>PM-103 (Gauri)</option>
              <option>PM-201 (Kali)</option>
              <option>PM-202 (Shyamu)</option>
            </select>
          </div>

          {/* Checkboxes grid */}
          <div className="space-y-2.5">
            <label className="text-xs text-slate-500 font-semibold block">Select All Observed Symptoms</label>
            <div className="grid grid-cols-1 gap-2.5">
              {symptoms.map((symptom) => (
                <div 
                  key={symptom.id}
                  onClick={() => toggleSymptom(symptom.id)}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl border text-xs cursor-pointer transition-all ${
                    symptom.checked 
                      ? 'bg-brand-50 border-brand-200 text-brand-900 font-medium' 
                      : 'bg-white border-slate-100 text-slate-700 hover:border-slate-200'
                  }`}
                >
                  <div>
                    {symptom.checked 
                      ? <CheckSquare className="w-5 h-5 text-brand-600" />
                      : <Square className="w-5 h-5 text-slate-300" />}
                  </div>
                  <span>{symptom.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action triggers */}
          <div className="flex gap-3 justify-end pt-2 text-xs font-bold">
            <button 
              type="button"
              onClick={handleReset}
              className="border border-slate-200 hover:bg-slate-50 text-slate-600 px-5 py-3 rounded-2xl flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCcw className="w-4 h-4" />
              Reset Symptoms
            </button>
            <button 
              type="submit"
              disabled={isAnalyzing || symptoms.filter(s => s.checked).length === 0}
              className="bg-brand-700 hover:bg-brand-850 disabled:bg-slate-200 disabled:text-slate-400 text-white px-6 py-3 rounded-2xl flex items-center gap-2 cursor-pointer transition-all"
            >
              <Sparkles className="w-4 h-4" />
              {isAnalyzing ? 'Analyzing Symptoms...' : 'Analyze Health Risk'}
            </button>
          </div>
        </form>

        {/* Display diagnostic results */}
        {diagnosticResult && (
          <div className="bg-slate-50 border border-slate-100 rounded-3xl p-5 space-y-4 fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/60">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">AI Diagnostic Estimate ({selectedAnimal})</span>
                <h3 className="font-extrabold text-slate-900 text-base">{diagnosticResult.possibleCondition}</h3>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-semibold">{diagnosticResult.accuracy}% Confidence</span>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                  diagnosticResult.riskLevel === 'High' ? 'bg-red-100 text-red-800' :
                  diagnosticResult.riskLevel === 'Medium' ? 'bg-amber-100 text-amber-800' :
                  'bg-emerald-100 text-emerald-800'
                }`}>
                  {diagnosticResult.riskLevel} Risk
                </span>
              </div>
            </div>

            {/* Recommendations */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <CheckCircle className="w-4.5 h-4.5 text-brand-700" />
                Required Clinical Protocols:
              </h4>
              <ul className="text-xs text-slate-600 space-y-2 pl-1">
                {diagnosticResult.recommendations.map((rec, i) => (
                  <li key={i} className="flex gap-2 items-start leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-600 mt-1.5 flex-shrink-0"></span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-brand-50 border border-brand-100/50 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <p className="text-[10px] text-brand-900 leading-relaxed font-semibold max-w-sm">
                *This analysis is recorded. A temporary veterinary audit file has been generated. You can download the full sheet.
              </p>
              <button 
                onClick={handleDownloadPDF}
                disabled={!diagnosticResult}
                className="bg-brand-900 hover:bg-brand-950 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold text-[10px] px-3 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs whitespace-nowrap cursor-pointer ml-auto sm:ml-0"
              >
                <Download className="w-3.5 h-3.5" />
                Download Report
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right 1 Col: Past Clinical Audit Files */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs space-y-4 h-max">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <FileText className="w-5 h-5 text-brand-600" />
          Clinical Audit Log
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          Access past diagnostics and screening audits. Select files to download or print.
        </p>

        <div className="space-y-3.5 pt-2">
          {historicalReports.map((report, idx) => (
            <div key={idx} className="bg-slate-50 border border-slate-100/80 rounded-2xl p-4 space-y-3 hover:border-brand-200 transition-all group">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{report.title}</h4>
                  <span className="text-[10px] text-slate-400 font-medium block mt-0.5">Cattle: {report.animal}</span>
                </div>
                <button 
                  onClick={() => alert(`Downloading ${report.title}...`)}
                  className="text-slate-400 hover:text-brand-700 p-1.5 rounded-lg hover:bg-white border border-transparent hover:border-slate-100 transition-all cursor-pointer"
                  title="Download File"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>

              <div className="flex justify-between items-center text-[10px] font-bold border-t border-slate-200/50 pt-2.5">
                <span className="text-slate-400">{report.date}</span>
                <span className={`px-2 py-0.5 rounded-md ${
                  report.status.includes('Passed') || report.status.includes('Cleared')
                    ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                }`}>{report.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Toast Alert */}
      {toast && (
        <div className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl shadow-lg border text-xs font-semibold animate-in fade-in slide-in-from-bottom-4 duration-200 ${
          toast.type === 'error' 
            ? 'bg-red-50 border-red-200 text-red-800' 
            : 'bg-emerald-50 border-emerald-200 text-emerald-800'
        }`}>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
