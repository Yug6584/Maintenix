const MaintenanceRequest = require('../models/MaintenanceRequest');
const Equipment = require('../models/Equipment');
const User = require('../models/User');

/**
 * Intelligence Layer Service
 * Implements rule-based intelligence for:
 * 1. Smart Workload Balancer
 * 2. Auto Preventive Trigger
 * 3. Equipment Health Monitoring
 */

class IntelligenceService {
  
  /**
   * SMART WORKLOAD BALANCER
   * Recommends the best technician for assignment based on:
   * - Current workload (active tasks)
   * - Team membership
   * - Availability
   */
  static async recommendTechnician(teamId, requestPriority = 'Medium') {
    try {
      // Get all technicians in the team
      const technicians = await User.find({
        role: 'Technician',
        isActive: true,
        // Assuming we have a teamId field or teams array
        $or: [
          { teamId: teamId },
          { teams: teamId }
        ]
      }).select('_id name email specialization');

      if (technicians.length === 0) {
        return {
          success: false,
          message: 'No available technicians in the team'
        };
      }

      // Get current workload for each technician
      const workloadData = await MaintenanceRequest.getTechnicianWorkload(teamId);
      
      // Create workload map
      const workloadMap = {};
      workloadData.forEach(item => {
        workloadMap[item._id?.toString()] = {
          activeRequests: item.activeRequests,
          newRequests: item.newRequests,
          inProgressRequests: item.inProgressRequests
        };
      });

      // Calculate recommendation scores
      const recommendations = technicians.map(tech => {
        const workload = workloadMap[tech._id.toString()] || {
          activeRequests: 0,
          newRequests: 0,
          inProgressRequests: 0
        };

        // Base score (lower workload = higher score)
        let score = 100 - (workload.activeRequests * 10);
        
        // Penalty for in-progress tasks (they need immediate attention)
        score -= workload.inProgressRequests * 15;
        
        // Priority adjustment
        if (requestPriority === 'Critical' || requestPriority === 'High') {
          // Prefer technicians with fewer in-progress tasks for urgent work
          score -= workload.inProgressRequests * 10;
        }

        return {
          technician: tech,
          workload: workload,
          score: Math.max(0, score),
          recommendation: this.getRecommendationLevel(score, workload.activeRequests)
        };
      });

      // Sort by score (highest first)
      recommendations.sort((a, b) => b.score - a.score);

      return {
        success: true,
        recommendations: recommendations,
        bestMatch: recommendations[0],
        workloadAnalysis: {
          totalTechnicians: technicians.length,
          averageWorkload: recommendations.reduce((sum, r) => sum + r.workload.activeRequests, 0) / technicians.length,
          teamCapacity: this.calculateTeamCapacity(recommendations)
        }
      };

    } catch (error) {
      console.error('Technician recommendation error:', error);
      return {
        success: false,
        message: 'Error calculating technician recommendations'
      };
    }
  }

  /**
   * Get recommendation confidence level
   */
  static getRecommendationLevel(score, activeRequests) {
    if (score >= 80 && activeRequests <= 2) return 'Highly Recommended';
    if (score >= 60 && activeRequests <= 4) return 'Recommended';
    if (score >= 40 && activeRequests <= 6) return 'Available';
    return 'Overloaded';
  }

  /**
   * Calculate team capacity
   */
  static calculateTeamCapacity(recommendations) {
    const totalCapacity = recommendations.length * 8; // Assuming 8 tasks per technician max
    const currentLoad = recommendations.reduce((sum, r) => sum + r.workload.activeRequests, 0);
    const utilization = (currentLoad / totalCapacity) * 100;

    return {
      totalCapacity,
      currentLoad,
      utilization: Math.round(utilization),
      status: utilization > 80 ? 'High' : utilization > 60 ? 'Medium' : 'Low'
    };
  }

  /**
   * AUTO PREVENTIVE TRIGGER
   * Analyzes equipment breakdown patterns and suggests preventive maintenance
   */
  static async analyzePreventiveTriggers() {
    try {
      // Find equipment with breakdown patterns
      const equipmentNeedingPreventive = await Equipment.findNeedingPreventiveTrigger();
      
      const triggers = [];

      for (const equipment of equipmentNeedingPreventive) {
        const analysis = await this.analyzeEquipmentBreakdowns(equipment);
        
        if (analysis.needsPreventive) {
          triggers.push({
            equipmentId: equipment.equipmentId,
            equipmentName: equipment.name,
            location: equipment.location,
            assignedTeamId: equipment.assignedTeamId,
            triggerReason: analysis.reason,
            severity: analysis.severity,
            recommendedAction: analysis.recommendedAction,
            breakdownPattern: analysis.pattern,
            healthScore: equipment.healthScore,
            lastMaintenance: equipment.lastMaintenanceDate
          });
        }
      }

      return {
        success: true,
        triggers: triggers,
        summary: {
          totalEquipment: equipmentNeedingPreventive.length,
          triggersGenerated: triggers.length,
          highPriority: triggers.filter(t => t.severity === 'High').length,
          mediumPriority: triggers.filter(t => t.severity === 'Medium').length
        }
      };

    } catch (error) {
      console.error('Preventive trigger analysis error:', error);
      return {
        success: false,
        message: 'Error analyzing preventive triggers'
      };
    }
  }

  /**
   * Analyze individual equipment breakdown patterns
   */
  static async analyzeEquipmentBreakdowns(equipment) {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentBreakdowns = equipment.recentBreakdowns || equipment.breakdownHistory?.filter(
      b => b.date >= thirtyDaysAgo
    ) || [];

    // Pattern analysis
    const pattern = {
      frequency: recentBreakdowns.length,
      timespan: '30 days',
      issues: recentBreakdowns.map(b => b.issue),
      severity: recentBreakdowns.map(b => b.severity)
    };

    // Determine if preventive maintenance is needed
    let needsPreventive = false;
    let reason = '';
    let severity = 'Low';
    let recommendedAction = '';

    // Rule 1: 3+ breakdowns in 30 days
    if (recentBreakdowns.length >= 3) {
      needsPreventive = true;
      reason = `${recentBreakdowns.length} breakdowns in last 30 days`;
      severity = recentBreakdowns.length >= 5 ? 'High' : 'Medium';
      recommendedAction = 'Schedule comprehensive preventive maintenance';
    }

    // Rule 2: Health score below threshold
    if (equipment.healthScore <= 30) {
      needsPreventive = true;
      reason += (reason ? ' and ' : '') + `Low health score (${equipment.healthScore})`;
      severity = 'High';
      recommendedAction = 'Immediate preventive maintenance required';
    }

    // Rule 3: Recurring same issues
    const issueFrequency = {};
    recentBreakdowns.forEach(b => {
      issueFrequency[b.issue] = (issueFrequency[b.issue] || 0) + 1;
    });

    const recurringIssues = Object.entries(issueFrequency).filter(([issue, count]) => count >= 2);
    if (recurringIssues.length > 0) {
      needsPreventive = true;
      reason += (reason ? ' and ' : '') + `Recurring issues: ${recurringIssues.map(([issue]) => issue).join(', ')}`;
      severity = severity === 'High' ? 'High' : 'Medium';
      recommendedAction = 'Focus on root cause analysis and preventive measures';
    }

    return {
      needsPreventive,
      reason,
      severity,
      recommendedAction,
      pattern,
      confidence: this.calculateTriggerConfidence(recentBreakdowns, equipment.healthScore)
    };
  }

  /**
   * Calculate confidence in preventive trigger recommendation
   */
  static calculateTriggerConfidence(breakdowns, healthScore) {
    let confidence = 0;

    // Breakdown frequency confidence
    if (breakdowns.length >= 5) confidence += 40;
    else if (breakdowns.length >= 3) confidence += 30;
    else if (breakdowns.length >= 2) confidence += 20;

    // Health score confidence
    if (healthScore <= 20) confidence += 30;
    else if (healthScore <= 40) confidence += 20;
    else if (healthScore <= 60) confidence += 10;

    // Pattern consistency
    const issues = breakdowns.map(b => b.issue);
    const uniqueIssues = [...new Set(issues)];
    if (uniqueIssues.length < issues.length) {
      confidence += 20; // Recurring issues increase confidence
    }

    // Time pattern
    const timeSpread = this.analyzeTimePattern(breakdowns);
    confidence += timeSpread.consistency * 10;

    return Math.min(100, confidence);
  }

  /**
   * Analyze time pattern of breakdowns
   */
  static analyzeTimePattern(breakdowns) {
    if (breakdowns.length < 2) return { consistency: 0 };

    const dates = breakdowns.map(b => new Date(b.date)).sort();
    const intervals = [];

    for (let i = 1; i < dates.length; i++) {
      const interval = dates[i] - dates[i - 1];
      intervals.push(interval / (1000 * 60 * 60 * 24)); // Convert to days
    }

    const avgInterval = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
    const variance = intervals.reduce((sum, interval) => sum + Math.pow(interval - avgInterval, 2), 0) / intervals.length;
    const consistency = Math.max(0, 1 - (variance / (avgInterval * avgInterval)));

    return {
      consistency,
      averageInterval: avgInterval,
      pattern: avgInterval < 7 ? 'Frequent' : avgInterval < 14 ? 'Regular' : 'Sporadic'
    };
  }

  /**
   * Generate preventive maintenance request
   */
  static async generatePreventiveRequest(trigger, managerId) {
    try {
      const preventiveRequest = new MaintenanceRequest({
        subject: `Preventive Maintenance - ${trigger.equipmentName}`,
        description: `Auto-generated preventive maintenance request based on breakdown pattern analysis. ${trigger.triggerReason}`,
        requestType: 'Preventive',
        priority: trigger.severity === 'High' ? 'High' : 'Medium',
        equipmentId: trigger.equipmentId,
        selectedIssue: 'Preventive Maintenance',
        assignedTeamId: trigger.assignedTeamId,
        requestedBy: managerId,
        isAutoGenerated: true,
        triggerReason: 'Breakdown Pattern',
        scheduledDate: this.calculatePreventiveSchedule(trigger.severity),
        notes: `Auto-generated based on: ${trigger.triggerReason}. Recommended action: ${trigger.recommendedAction}`
      });

      await preventiveRequest.save();

      return {
        success: true,
        request: preventiveRequest,
        message: 'Preventive maintenance request generated successfully'
      };

    } catch (error) {
      console.error('Generate preventive request error:', error);
      return {
        success: false,
        message: 'Error generating preventive maintenance request'
      };
    }
  }

  /**
   * Calculate when preventive maintenance should be scheduled
   */
  static calculatePreventiveSchedule(severity) {
    const now = new Date();
    const daysToAdd = severity === 'High' ? 1 : severity === 'Medium' ? 3 : 7;
    
    const scheduledDate = new Date(now);
    scheduledDate.setDate(scheduledDate.getDate() + daysToAdd);
    
    return scheduledDate;
  }

  /**
   * Equipment Health Monitoring
   */
  static async monitorEquipmentHealth() {
    try {
      const criticalEquipment = await Equipment.find({
        isActive: true,
        isScrap: false,
        healthScore: { $lte: 30 }
      });

      const alerts = criticalEquipment.map(equipment => ({
        equipmentId: equipment.equipmentId,
        equipmentName: equipment.name,
        location: equipment.location,
        healthScore: equipment.healthScore,
        alertLevel: equipment.healthScore <= 10 ? 'Critical' : equipment.healthScore <= 20 ? 'High' : 'Medium',
        recommendedAction: equipment.healthScore <= 10 ? 'Immediate inspection required' : 'Schedule maintenance soon'
      }));

      return {
        success: true,
        alerts: alerts,
        summary: {
          totalCritical: alerts.filter(a => a.alertLevel === 'Critical').length,
          totalHigh: alerts.filter(a => a.alertLevel === 'High').length,
          totalMedium: alerts.filter(a => a.alertLevel === 'Medium').length
        }
      };

    } catch (error) {
      console.error('Equipment health monitoring error:', error);
      return {
        success: false,
        message: 'Error monitoring equipment health'
      };
    }
  }
}

module.exports = IntelligenceService;