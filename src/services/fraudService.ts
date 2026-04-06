export interface UserBehavior {
  mouseMovement: number;
  clickSpeed: number;
  isBot: boolean;
  lastImpressionTime: number;
}

let behavior: UserBehavior = {
  mouseMovement: 0,
  clickSpeed: 0,
  isBot: false,
  lastImpressionTime: 0
};

// Track mouse movement
window.addEventListener('mousemove', () => {
  behavior.mouseMovement++;
});

export const fraudService = {
  recordImpression() {
    behavior.lastImpressionTime = Date.now();
  },

  async checkFraud(type: 'impression' | 'click' | 'conversion', viewerUid?: string): Promise<boolean> {
    const now = Date.now();
    
    // 1. Bot detection: No mouse movement
    if (behavior.mouseMovement < 5 && type !== 'impression') {
      console.warn('Fraud detected: No mouse movement detected before interaction.');
      behavior.isBot = true;
    }

    // 2. Bot detection: Click too fast after impression
    if (type === 'click' && behavior.lastImpressionTime > 0) {
      behavior.clickSpeed = now - behavior.lastImpressionTime;
      if (behavior.clickSpeed < 200) {
        console.warn(`Fraud detected: Click speed too fast (${behavior.clickSpeed}ms).`);
        behavior.isBot = true;
      }
    }

    // 3. Server-side check
    try {
      const response = await fetch('/api/fraud/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, behavior, viewerUid })
      });
      
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const result = await response.json();
        if (result.status === 'fraud') {
          return true;
        }
      } else {
        console.warn('Fraud check returned non-JSON response, assuming safe');
      }
    } catch (error) {
      console.error('Fraud check failed, assuming safe:', error);
    }

    return behavior.isBot;
  },

  resetBehavior() {
    behavior = {
      mouseMovement: 0,
      clickSpeed: 0,
      isBot: false,
      lastImpressionTime: 0
    };
  }
};
