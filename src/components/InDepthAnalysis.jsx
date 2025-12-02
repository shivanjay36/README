import React, { useMemo } from 'react';
import './InDepthAnalysis.css';

function InDepthAnalysis({ float, prediction }) {
  const analysis = useMemo(() => {
    if (!float || !prediction) return null;

    const insights = [];
    const recommendations = [];
    const risks = [];

    // Quality analysis
    if (prediction.fish_quality > 70) {
      insights.push('✅ Excellent habitat quality - optimal conditions for fish');
      recommendations.push('This location is ideal for fishing operations');
    } else if (prediction.fish_quality > 50) {
      insights.push('⚠️ Moderate habitat quality - acceptable but not optimal');
      recommendations.push('Monitor parameters closely for changes');
    } else {
      insights.push('❌ Low habitat quality - suboptimal conditions');
      risks.push('Fish populations may be stressed or declining');
      recommendations.push('Consider investigating causes of poor quality');
    }

    // Quantity analysis
    if (prediction.fish_quantity > 300) {
      insights.push('🐟 High fish density - abundant population');
    } else if (prediction.fish_quantity > 150) {
      insights.push('🐠 Moderate fish density - stable population');
    } else {
      insights.push('🐡 Low fish density - limited population');
      risks.push('Low fish quantity may indicate overfishing or poor habitat');
    }

    // Parameter-specific analysis
    if (float.oxygen < 4) {
      risks.push('⚠️ Low oxygen levels - may cause fish stress or mortality');
      recommendations.push('Investigate oxygen depletion causes');
    }
    if (float.temperature > 28 || float.temperature < 10) {
      risks.push('⚠️ Extreme temperature - outside optimal range for most species');
    }
    if (float.chlorophyll > 3) {
      insights.push('🌿 High chlorophyll - indicates high primary productivity');
    }
    if (float.depth > 1000) {
      insights.push('🌊 Deep water location - limited light penetration');
    }

    // SHAP analysis
    const topContributors = [];
    if (prediction.shap_quality) {
      const qualityContribs = Object.entries(prediction.shap_quality)
        .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
        .slice(0, 3);
      topContributors.push(...qualityContribs.map(([param, val]) => ({
        param,
        impact: val,
        type: 'quality'
      })));
    }

    return {
      insights,
      recommendations,
      risks,
      topContributors
    };
  }, [float, prediction]);

  if (!analysis) return null;

  return (
    <div className="in-depth-analysis">
      <h4>🔬 In-Depth Analysis</h4>
      
      <div className="analysis-section">
        <h5>💡 Key Insights</h5>
        <ul>
          {analysis.insights.map((insight, idx) => (
            <li key={idx}>{insight}</li>
          ))}
        </ul>
      </div>

      {analysis.risks.length > 0 && (
        <div className="analysis-section risks">
          <h5>⚠️ Risk Factors</h5>
          <ul>
            {analysis.risks.map((risk, idx) => (
              <li key={idx}>{risk}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="analysis-section">
        <h5>📋 Recommendations</h5>
        <ul>
          {analysis.recommendations.map((rec, idx) => (
            <li key={idx}>{rec}</li>
          ))}
        </ul>
      </div>

      {analysis.topContributors.length > 0 && (
        <div className="analysis-section">
          <h5>📊 Top Contributing Factors</h5>
          <div className="contributors-list">
            {analysis.topContributors.map((contrib, idx) => (
              <div key={idx} className="contributor-item">
                <span className="contributor-param">{contrib.param}</span>
                <span className={`contributor-impact ${contrib.impact > 0 ? 'positive' : 'negative'}`}>
                  {contrib.impact > 0 ? '+' : ''}{contrib.impact.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default InDepthAnalysis;

