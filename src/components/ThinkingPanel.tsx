import React from 'react';
import { GlassCard } from './GlassCard';
import { BrainCircuit, CheckCircle, XCircle, Mail, MessageSquare, Lightbulb, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

interface AnalysisResult {
    score: number;
    tier: string;
    isQualified: boolean;
    qualificationReason: string;
    painPoints: string[];
    themes: string[];
    suggestedAngles: string[];
    suggestedDm: string;
    suggestedEmail: string;
}

interface ThinkingPanelProps {
    analyzing: boolean;
    analysis: AnalysisResult | null;
    onAnalyze: () => void;
    hasIcp: boolean;
}

export const ThinkingPanel: React.FC<ThinkingPanelProps> = ({ analyzing, analysis, onAnalyze, hasIcp }) => {
    if (analyzing) {
        return (
            <GlassCard className="h-full flex flex-col items-center justify-center min-h-[400px] thinking-border border-primary/50">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                    <BrainCircuit className="w-16 h-16 text-primary mb-4" />
                </motion.div>
                <span className="text-lg font-medium text-white animate-pulse">AI is analyzing lead data...</span>
                <span className="text-sm text-gray-400 mt-2">Checking against ICP criteria</span>
            </GlassCard>
        );
    }

    if (!analysis) {
        return (
            <GlassCard className="h-full flex flex-col items-center justify-center min-h-[400px]">
                <BrainCircuit className="w-16 h-16 text-gray-600 mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">Ready to Analyze</h3>
                <p className="text-gray-400 text-center max-w-xs mb-6">
                    Compare this lead against your ICP to get qualification scores and outreach drafts.
                </p>
                <button
                    onClick={onAnalyze}
                    disabled={!hasIcp}
                    className="btn-primary"
                >
                    {hasIcp ? 'Run Analysis' : 'Select an ICP First'}
                </button>
            </GlassCard>
        );
    }

    return (
        <GlassCard className="h-full overflow-y-auto max-h-[calc(100vh-100px)] custom-scrollbar">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${analysis.isQualified ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        {analysis.isQualified ? <CheckCircle className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white">
                            Score: <span className="text-primary">{analysis.score}/100</span>
                        </h3>
                        <span className="text-xs text-gray-400 px-2 py-0.5 rounded border border-white/10">
                            Tier {analysis.tier}
                        </span>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {/* Reasoning */}
                <div>
                    <h4 className="text-sm font-semibold text-gray-300 mb-2 uppercase tracking-wider">Qualification Reason</h4>
                    <p className="text-sm text-gray-400 leading-relaxed bg-black/20 p-3 rounded-lg border border-white/5">
                        {analysis.qualificationReason}
                    </p>
                </div>

                {/* Pain Points */}
                <div>
                    <h4 className="text-sm font-semibold text-gray-300 mb-2 uppercase tracking-wider flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-secondary" /> Pain Points
                    </h4>
                    <ul className="space-y-2">
                        {analysis.painPoints?.map((idx, i) => (
                            <li key={i} className="text-sm text-gray-400 flex items-start gap-2">
                                <span className="text-secondary">•</span> {idx}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Suggested Angles */}
                <div>
                    <h4 className="text-sm font-semibold text-gray-300 mb-2 uppercase tracking-wider flex items-center gap-2">
                        <Lightbulb className="w-4 h-4 text-accent" /> Angles
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {analysis.suggestedAngles?.map((angle, i) => (
                            <span key={i} className="text-xs bg-accent/10 text-accent px-3 py-1 rounded-full border border-accent/20">
                                {angle}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Drafts */}
                <div className="bg-white/5 rounded-lg p-4 border border-white/10 space-y-4">
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="flex items-center gap-2 text-sm text-white font-medium">
                                <MessageSquare className="w-4 h-4 text-primary" /> LinkedIn DM
                            </span>
                            <button className="text-xs text-primary hover:text-white" onClick={() => navigator.clipboard.writeText(analysis.suggestedDm)}>Copy</button>
                        </div>
                        <p className="text-xs text-gray-400 font-mono bg-black/40 p-3 rounded">{analysis.suggestedDm}</p>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="flex items-center gap-2 text-sm text-white font-medium">
                                <Mail className="w-4 h-4 text-primary" /> Email
                            </span>
                            <button className="text-xs text-primary hover:text-white" onClick={() => navigator.clipboard.writeText(analysis.suggestedEmail)}>Copy</button>
                        </div>
                        <p className="text-xs text-gray-400 font-mono bg-black/40 p-3 rounded">{analysis.suggestedEmail}</p>
                    </div>
                </div>
            </div>
        </GlassCard>
    );
};
