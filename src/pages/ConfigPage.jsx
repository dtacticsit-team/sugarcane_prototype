import React, { useState } from 'react';
import { SlidersHorizontal, RotateCcw, DatabaseZap, CheckCircle2, AlertTriangle } from 'lucide-react';
import { usePrototype } from '../context/PrototypeContext';
import { PageHeader } from '../components/ui/PageHeader';
import { ComplianceBanner } from '../components/ui/ComplianceBanner';
import { StatusBadge } from '../components/ui/StatusBadge';

export function ConfigPage() {
  const { targets, updateTargets, resetDemoData, setConfirmState, dataState, validationReport } =
    usePrototype();
  const [form, setForm] = useState(targets);

  const handleSubmit = (e) => {
    e.preventDefault();
    updateTargets({
      dailyTargetTons: Number(form.dailyTargetTons) || 4600,
      weeklyTargetTons: Number(form.weeklyTargetTons) || 32200,
      monthlyTargetTons: Number(form.monthlyTargetTons) || 128800,
      defaultCaneRatePerTon: Number(form.defaultCaneRatePerTon) || 3150,
      defaultCuttingRatePerTon: Number(form.defaultCuttingRatePerTon) || 450,
      seniorityRuleMode: form.seniorityRuleMode,
    });
  };

  const datasetSummary = Object.entries(dataState).map(([key, val]) => ({
    key,
    count: Array.isArray(val) ? val.length : 1,
  }));

  return (
    <div>
      <PageHeader
        eyebrow="ADMINISTRATION · CONFIGURATION"
        title="Prototype Rules & Target Configuration"
        subtitle="Configure factory crushing targets, editable cutting rate, and configurable seniority rule mode in memory."
      />

      <ComplianceBanner
        title="Configurable Business Rules (In-Memory Only)"
        description="Seniority rule logic and cutting rates (₹450/t reference) remain editable until confirmed by PSSK / MRN Pandavapura management."
        pillText="IN-MEMORY CONFIG"
      />

      <div className="grid-equal-2">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Operational Targets & Parameters</h2>
              <p>Changes immediately recalculate Management Dashboard KPIs and chart targets</p>
            </div>
            <SlidersHorizontal size={16} style={{ color: 'var(--brand-primary)' }} />
          </div>
          <form onSubmit={handleSubmit} className="panel-body form-grid">
            <label className="form-field">
              Daily Cane Target (tons)
              <input
                type="number"
                min="100"
                value={form.dailyTargetTons}
                onChange={(e) => setForm({ ...form, dailyTargetTons: e.target.value })}
              />
            </label>
            <label className="form-field">
              Weekly Cane Target (tons)
              <input
                type="number"
                min="700"
                value={form.weeklyTargetTons}
                onChange={(e) => setForm({ ...form, weeklyTargetTons: e.target.value })}
              />
            </label>
            <label className="form-field">
              4-Week Monthly Target (tons)
              <input
                type="number"
                min="2800"
                value={form.monthlyTargetTons}
                onChange={(e) => setForm({ ...form, monthlyTargetTons: e.target.value })}
              />
            </label>
            <label className="form-field">
              Demo Cane Base Rate (₹ / ton)
              <input
                type="number"
                min="500"
                value={form.defaultCaneRatePerTon || 3150}
                onChange={(e) => setForm({ ...form, defaultCaneRatePerTon: e.target.value })}
              />
            </label>
            <label className="form-field">
              Default Cutting Rate (₹ / ton)
              <input
                type="number"
                min="100"
                value={form.defaultCuttingRatePerTon}
                onChange={(e) => setForm({ ...form, defaultCuttingRatePerTon: e.target.value })}
              />
              <small>Editable demonstration rate (not fixed permanently).</small>
            </label>
            <label className="form-field full">
              Configurable Seniority Rule Mode
              <select
                value={form.seniorityRuleMode}
                onChange={(e) => setForm({ ...form, seniorityRuleMode: e.target.value })}
              >
                <option value="original_registration_first">
                  Original Farmer Registration / Agreement Seniority (Default)
                </option>
                <option value="planting_date_plus_variety">
                  Planting Date + Cane Variety Maturity Window
                </option>
                <option value="division_quota_weighted">
                  Division-Weighted Seniority Queue
                </option>
              </select>
              <small>Original seniority is always preserved independently from operational scheduling.</small>
            </label>

            <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
              <button
                type="button"
                className="btn secondary"
                onClick={() =>
                  setConfirmState({
                    kicker: 'RESET CONFIG',
                    title: 'Restore default JSON sample state?',
                    message: 'Resets all 23 JSON datasets, targets (4,600 / 32,200 / 1,28,800 t), and cutting rate (₹450/t).',
                    confirmLabel: 'Restore Defaults',
                    onConfirm: () => {
                      resetDemoData();
                      setForm({
                        dailyTargetTons: 4600,
                        weeklyTargetTons: 32200,
                        monthlyTargetTons: 128800,
                        defaultCaneRatePerTon: 3150,
                        defaultCuttingRatePerTon: 450,
                        seniorityRuleMode: 'original_registration_first',
                      });
                    },
                  })
                }
              >
                <RotateCcw size={14} /> Reset Demo Data
              </button>
              <button type="submit" className="btn primary">
                Apply Configuration
              </button>
            </div>
          </form>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>23-JSON Data Integrity Validator</h2>
              <p>Live referential, weight, cane yard & payment formula checks</p>
            </div>
            <DatabaseZap size={16} style={{ color: 'var(--brand-primary)' }} />
          </div>
          <div className="panel-body">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 700 }}>
                {validationReport.isValid ? (
                  <CheckCircle2 size={16} style={{ color: 'var(--brand-primary)' }} />
                ) : (
                  <AlertTriangle size={16} style={{ color: 'var(--red-text)' }} />
                )}
                <span>
                  {validationReport.isValid
                    ? 'All 23 datasets passed referential & formula checks'
                    : `${validationReport.errors.length} integrity error(s) detected`}
                </span>
              </div>
              <StatusBadge
                status={validationReport.isValid ? 'Valid' : 'Errors'}
                tone={validationReport.isValid ? 'green' : 'red'}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6, fontSize: 11 }}>
              {datasetSummary.map((ds) => (
                <div
                  key={ds.key}
                  style={{
                    padding: '6px 8px',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 6,
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 4,
                  }}
                >
                  <span style={{ color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {ds.key}
                  </span>
                  <b>{ds.count}</b>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
