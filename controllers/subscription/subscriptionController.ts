import { Request, Response, NextFunction } from 'express';
import { AppError, handleError } from '../../utils/erroHandler';
import { checkoutSessionSchema, portalSessionSchema, stripeCustomerUpdateSchema, subscriptionSchema } from '../../services/subscription/subscriptionValidation';
import Joi from "joi";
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

  private validate(schema: Joi.ObjectSchema, data: any) {
    const { error } = schema.validate(data);
    if (error) {
      throw new AppError(error.details[0].message, 400);
    }
  }
  async createCheckoutSession(req: any, res: Response, next: NextFunction) {
    try {

      this.validate(checkoutSessionSchema, req.body);
      const user = req.user;
      

      const sessionURL = await checkoutSession(req.body.lookupKey, {
        customer: user?.stripe_customer_id,
        customer_email: user?.email,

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
      this.validate(portalSessionSchema, req.body);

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
      this.validate(stripeCustomerUpdateSchema, req.body);
      const { address_1, address_2, city, postal_code, country, state } = req.body;
      const user = req.user;
      
      const customerData = await stirpeCustomerUpdate(
        user.stripe_customer_id, {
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
      console.error('Error in stripeCustomerDetailsUpdate:', error);
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).send({ isSuccess: false, message });
    }
  }


  // async subscriptions(req: any, res: Response, next: NextFunction) {
  //   try {
  //     const { object } = req.body.data || {};
  //     const user = req.user;
  
  //     if (req.body.type === 'customer.subscription.created') {
  //       let requiredFields: any = {
  //         billingCycleStartDate: object.current_period_start,
  //         billingCycleEndDate: object.current_period_end,
  //         stripesubscriptionid: object.id,
  //         planId: object.plan.id,
  //         status: true,
  //       };
  //       this.validate(subscriptionSchema, req.body);

  //       requiredFields.billingCycleStartDate = new Date(object.current_period_start * 1000);
  //       requiredFields.billingCycleEndDate = new Date(object.current_period_end * 1000);
  
  //       const subscriptionExists = await getSubscriptionByConditions(this.supabase, 'Subscriptions', {
  //         stripesubscriptionid: requiredFields.stripesubscriptionid,
  //       });
  
  //       if (subscriptionExists) {
  //         throw new AppError(MESSEGES.SUBSCRIPTION_ALREADY_EXISTS, 400);
  //       }
  
  //       const subscription = await createSubscription(this.supabase, 'Subscriptions', requiredFields);
  
  //       return res.status(201).send({
  //         isSuccess: true,
  //         message: MESSEGES.SUBSCRIPTION_CREATED_SUCCESS,
  //         subscription,
  //       });
  //     } else if (req.body.type === 'customer.subscription.deleted') {
  //       const subscription = await getSubscriptionByConditions(this.supabase, 'Subscriptions', { userId: user.id });
  
      
        
  //       if (!subscription) {
  //         throw new AppError(MESSEGES.SUBSCRIPTION_NOT_EXIST, 404);
  //       }
  
  //       await updateSubscriptionStatus(this.supabase, 'Subscriptions', subscription.id, false);
  
  //       return res.status(201).send({
  //         isSuccess: true,
  //         message: MESSEGES.SUBSCRIPTION_DELETED_SUCCESS,
  //       });
  //     } else {
  //       // Handle other types of subscription events if necessary
  //       console.warn(`Unhandled subscription event type: ${req.body.type}`);
  //       return res.status(400).send({
  //         isSuccess: false,
  //         message: `Unhandled subscription event type: ${req.body.type}`,
  //       });
  //     }
  //   } catch (error) {
  //     console.log('Error in subscriptions handler:', error);
  //     const { statusCode, message } = handleError(error);
  //     return res.status(statusCode).send({ isSuccess: false, message });
  //   }
  // }
  
  async subscriptions(req: any, res: Response, next: NextFunction) {
    try {
      const { object } = req.body.data || {};
      const user = req.user;
  
      if (req.body.type === 'customer.subscription.created') {
        let requiredFields: any = {
          billingCycleStartDate: object.current_period_start,
          billingCycleEndDate: object.current_period_end,
          stripesubscriptionid: object.id,
          planId: object.plan.id,
          status: true,
        };
  
  
        // this.validate(subscriptionSchema, req.body);
  
        requiredFields.billingCycleStartDate = new Date(object.current_period_start * 1000);
        requiredFields.billingCycleEndDate = new Date(object.current_period_end * 1000);
  
        console.log('Converted billing cycle dates:', {
          billingCycleStartDate: requiredFields.billingCycleStartDate,
          billingCycleEndDate: requiredFields.billingCycleEndDate,
        });
  
        const subscriptionExists = await getSubscriptionByConditions(this.supabase, 'Subscriptions', {
          stripesubscriptionid: requiredFields.stripesubscriptionid,
        });
  
        if (subscriptionExists) {
          throw new AppError(MESSEGES.SUBSCRIPTION_ALREADY_EXISTS, 400);
        }
  
        const subscription = await createSubscription(this.supabase, 'Subscriptions', requiredFields);
  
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
  
        await updateSubscriptionStatus(this.supabase, 'Subscriptions', subscription.id, false);
  
        return res.status(201).send({
          isSuccess: true,
          message: MESSEGES.SUBSCRIPTION_DELETED_SUCCESS,
        });
      } else {
      
        console.log(`Unhandled subscription event type: ${req.body.type}`);
        return res.status(400).send({
          isSuccess: false,
          message: `Unhandled subscription event type: ${req.body.type}`,
        });
      }
    } catch (error) {
      console.log('Error in subscriptions handler:', error);
      const { statusCode, message } = handleError(error);
      return res.status(statusCode).send({ isSuccess: false, message });
    }
  }
  
}

export default SubscriptionController;
