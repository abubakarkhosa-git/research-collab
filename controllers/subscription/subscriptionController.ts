import { Request, Response, NextFunction } from 'express';
import { AppError, handleError } from '../../utils/erroHandler';
import {
  validateCheckoutSession,
  validatePortalSession,
  validateSubscription,
  validateStripeCustomerUpdate
} from '../../services/subscription/subscriptionValidation';

import {
  getCompanyByConditions,
  getSubscriptionByConditions,
  createSubscription,
  updateCompanyStatus,
  updateSubscriptionStatus,
  updateCompany
} from '../../services/subscription/subscriptionServices';

import {
  checkoutSession,
  portalSession,
  stirpeCustomerUpdate
} from '../../utils/stripe'
import { MESSEGES } from '../../constants/index'
import { SupabaseClient } from '@supabase/supabase-js';

class SubscriptionController {
  private supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
  }

  async createCheckoutSession(req: any, res: Response, next: NextFunction) {
    try {

      const validationResult: any = validateCheckoutSession(req.body);

      if (validationResult.error) {
        throw new AppError(validationResult.error.message, 400);
      }
      const user = req.user;

      const sessionURL = await checkoutSession(req.body.lookupKey, {
        customer: "cus_QWhodsTTTYE3SG",
        customer_email:   user?.email
        // customer: {user?.stripeCustomerId},
        // customer_email: {user?.email},
      });

      return res.status(201).send({
        isSuccess: true,
        message: MESSEGES.STRIPE_PAYMENT_SUCCESS,
        sessionURL,
      });

    } catch (error) {
      console.log(error)
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).send({ isSuccess: false, message });
    }
  }

  

  async createPortalSession(req: Request, res: Response, next: NextFunction) {
    try {
      const validationResult: any = validatePortalSession(req.body);
      if (validationResult.error) {
        throw new AppError(validationResult.msg, 400);
      }

      const portalURL = await portalSession(req.body.customerId);

      return res.status(201).send({
        isSuccess: true,
        message: MESSEGES.STRIPE_PAYMENT_SUCCESS,
        portalURL,
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).send({ isSuccess: false, message });
    }
  }


  async stripeCustomerDetailsUpdate(req: any, res: Response, next: NextFunction) {
    try {
      const validationResult: any = validateStripeCustomerUpdate(req.body);
      if (validationResult.error) {
        throw new AppError(validationResult.msg, 400);
      }

      const { address_1, address_2, city, postal_code, country, state } = req.body;

      const customerData = await stirpeCustomerUpdate('cus_QSg3r3pgJxRnS9'
        //user.stripeCustomerId
        , {
        line1: address_1,
        line2: address_2,
        city,
        postal_code: postal_code,
        country,
        state,
      });

      if (!customerData) {
        throw new AppError(MESSEGES.COULD_NOT_UPDATE_CUSTOMER_DETAILS, 400);
      }

   
      return res.status(201).send({
        isSuccess: true,
        message: MESSEGES.STIPE_CUSTOMER_UPDATE_SUCCESS,
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).send({ isSuccess: false, message });
    }
  }

  async subscriptions(req: any, res: Response, next: NextFunction) {
    try {
      const { previous_attributes, object } = req.body.data || {};
      const user =req.user;
     
      if (req.body.type === 'customer.subscription.created') {

        let requiredFields: any = {
          billingCycleStartDate: previous_attributes.current_period_start ,
          billingCycleEndDate: previous_attributes.current_period_end ,
          stripesubscriptionid: object.id,
          planId: object.plan.id,
          status: true,
        };

        const validationResult: any = validateSubscription(requiredFields);


        if (validationResult.error) {
          throw new AppError(validationResult.msg, 400);
        }

        requiredFields.billingCycleStartDate =new Date(previous_attributes.current_period_start * 1000)
        requiredFields.billingCycleEndDate =new Date(previous_attributes.current_period_end * 1000)
        

        const subscriptionExists = await getSubscriptionByConditions(this.supabase, 'Subscriptions', {
          stripesubscriptionid: requiredFields.stripesubscriptionid,
        });
        

        if (subscriptionExists) {
          throw new AppError(MESSEGES.SUBSCRIPTION_ALREADY_EXISTS, 400);
        }


        const subscription = await createSubscription(this.supabase, 'Subscriptions', requiredFields);


        if (!subscription) {
          throw new AppError(MESSEGES.SUBSCRIPTION_CREATED_FAILED, 400);
        }

        return res.status(201).send({
          isSuccess: true,
          message: MESSEGES.SUBSCRIPTION_CREATED_SUCCESS,
          subscription,
        });
      } else if (req.body.type === 'customer.subscription.deleted') {
        const subscription = await getSubscriptionByConditions(this.supabase, 'Subscriptions', { userId: user.id });


        if (!subscription) {
          throw new AppError(MESSEGES.SUBSCRIPTION_NOT_EXIST, 404);
        }

      
        subscription.status = false;

        await updateSubscriptionStatus(this.supabase, 'Subscriptions', subscription?.id, false);

        return res.status(201).send({
          isSuccess: true,
          message: MESSEGES.SUBSCRIPTION_CREATED_FAILED,
        });
      }
    } catch (error) {
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).send({ isSuccess: false, message });
    }
  }
 
}

export default SubscriptionController;
