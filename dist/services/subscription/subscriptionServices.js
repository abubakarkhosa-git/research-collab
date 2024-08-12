"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSubscription = exports.updateSubscriptionStatus = exports.createSubscription = exports.getSubscriptionByConditions = void 0;
const supabase_1 = __importDefault(require("../db/supabase"));
const getSubscriptionByConditions = (model_1, condition_1, ...args_1) => __awaiter(void 0, [model_1, condition_1, ...args_1], void 0, function* (model, condition, removeFields = "") {
    const { data, error } = yield supabase_1.default
        .getClient()
        .from(model)
        .select(removeFields ? `*` : `*`, { count: "exact" })
        .match(condition)
        .order("billingCycleEndDate", { ascending: false })
        .limit(1);
    if (error) {
        if (error.code === "PGRST116") {
            return null;
        }
        // if (data.length === 0) {
        //   return {
        //     has_used_free_plan:false,
        //     subscriptionPlan: null,
        //     subscriptionStartDate: null,
        //     subscriptionEndDate: null,
        //   };
        // }
        console.log(error, "error");
        throw new Error(error.message);
    }
    return data[0];
});
exports.getSubscriptionByConditions = getSubscriptionByConditions;
const createSubscription = (model, data) => __awaiter(void 0, void 0, void 0, function* () {
    const { data: subscriptionData, error } = yield supabase_1.default
        .getClient()
        .from(model)
        .insert(data)
        .select("*")
        .single();
    if (error) {
        throw new Error(error.message);
    }
    return subscriptionData;
});
exports.createSubscription = createSubscription;
const updateSubscriptionStatus = (model, userId, dataUpdated) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = yield supabase_1.default
        .getClient()
        .from(model)
        .update(dataUpdated)
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .select("*")
        .limit(1)
        .single();
    if (error) {
        throw new Error(error.message);
    }
    return data;
});
exports.updateSubscriptionStatus = updateSubscriptionStatus;
const updateSubscription = (userId, newEndDate) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error: updateError } = yield supabase_1.default
        .getClient()
        .from("Subscriptions")
        .update({ billingCycleEndDate: newEndDate, has_extended: true })
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .select("*")
        .limit(1)
        .single();
    if (updateError) {
        throw new Error(updateError.message);
    }
    return data;
});
exports.updateSubscription = updateSubscription;
