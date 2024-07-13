interface CheckoutSessionData {
  lookupKey: string;
}

interface PortalSessionData {
  customerId: string;
}

interface SubscriptionData {
  billingCycleStartDate: number;
  billingCycleEndDate: number;
  stripeSubscriptionId: string;
  planId: string;
}

interface StripeCustomerUpdateData {
  address1?: string;
  address2?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  state?: string;
}

interface ValidationResult {
  error: boolean | null;
  msg: string | null;
}

class CheckoutSessionValidator {
  private data: CheckoutSessionData;
  private error: boolean | null = null;
  private msg: string | null = null;

  constructor(data: CheckoutSessionData) {
    this.data = data;
  }

  validate(): ValidationResult {
    if (!this.data.lookupKey || typeof this.data.lookupKey !== 'string') {
      this.error = true;
      this.msg = 'lookupKey is required and should be a string';
    }
    return {
      error: this.error,
      msg: this.msg
    };
  }
}

class PortalSessionValidator {
  private data: PortalSessionData;
  private error: boolean | null = null;
  private msg: string | null = null;

  constructor(data: PortalSessionData) {
    this.data = data;
  }

  validate(): ValidationResult {
    if (!this.data.customerId || typeof this.data.customerId !== 'string') {
      this.error = true;
      this.msg = 'customerId is required and should be a string';
    }
    return {
      error: this.error,
      msg: this.msg
    };
  }
}

class SubscriptionValidator {
  private data: SubscriptionData;
  private error: boolean | null = null;
  private msg: string | null = null;

  constructor(data: SubscriptionData) {
    this.data = data;
  }

  validate(): ValidationResult {
    if (
      !this.data.billingCycleStartDate || 
      typeof this.data.billingCycleStartDate !== 'number'
    ) {
      this.error = true;
      this.msg = 'billingCycleStartDate is required and should be a number';
    } else if (
      !this.data.billingCycleEndDate || 
      typeof this.data.billingCycleEndDate !== 'number'
    ) {
      this.error = true;
      this.msg = 'billingCycleEndDate is required and should be a number';
    } else if (
      !this.data.stripeSubscriptionId || 
      typeof this.data.stripeSubscriptionId !== 'string'
    ) {
      this.error = true;
      this.msg = 'stripeSubscriptionId is required and should be a string';
    } else if (!this.data.planId || typeof this.data.planId !== 'string') {
      this.error = true;
      this.msg = 'planId is required and should be a string';
    }
    return {
      error: this.error,
      msg: this.msg
    };
  }
}

class StripeCustomerUpdateValidator {
  private data: StripeCustomerUpdateData;
  private error: boolean | null = null;
  private msg: string | null = null;

  constructor(data: StripeCustomerUpdateData) {
    this.data = data;
  }

  validate(): ValidationResult {
    const allowedFields = [
      'address1', 'address2', 'city', 'postalCode', 'country', 'state'
    ];

    for (const field of allowedFields) {
      if (this.data[field] && typeof this.data[field] !== 'string') {
        this.error = true;
        this.msg = `${field} should be a string`;
        break;
      }
    }

    return {
      error: this.error,
      msg: this.msg
    };
  }
}

const validateCheckoutSession = (data: CheckoutSessionData): ValidationResult => {
  const validator = new CheckoutSessionValidator(data);
  return validator.validate();
};

const validatePortalSession = (data: PortalSessionData): ValidationResult => {
  const validator = new PortalSessionValidator(data);
  return validator.validate();
};

const validateSubscription = (data: SubscriptionData): ValidationResult => {
  const validator = new SubscriptionValidator(data);
  return validator.validate();
};

const validateStripeCustomerUpdate = (data: StripeCustomerUpdateData): ValidationResult => {
  const validator = new StripeCustomerUpdateValidator(data);
  return validator.validate();
};

export { 
  validateCheckoutSession, 
  validatePortalSession, 
  validateSubscription, 
  validateStripeCustomerUpdate 
};
