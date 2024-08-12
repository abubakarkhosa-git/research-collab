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
Object.defineProperty(exports, "__esModule", { value: true });
const erroHandler_1 = require("../../utils/erroHandler");
const organizationValidation_1 = require("../../services/organization/organizationValidation");
const organizationService_1 = require("../../services/organization/organizationService");
const index_1 = require("../../constants/index");
class OrganizationController {
    validate(schema, data) {
        const { error } = schema.validate(data);
        if (error) {
            throw new erroHandler_1.AppError(error.details[0].message, 400);
        }
    }
    createOrganization(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(organizationValidation_1.createOrganizationSchema, req.body);
                const { name, description, phone, email } = req.body;
                const user = req.user;
                if (!user) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.USER_UNAUTHORIZED, 401);
                }
                const userHasOrganization = yield (0, organizationService_1.isOrganizationExists)(user.id);
                if (userHasOrganization) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.ORGANIZATION_ALREADY_EXISTS, 400);
                }
                const isUniqueName = yield (0, organizationService_1.isOrganizationNameUnique)(name);
                if (!isUniqueName) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.ALREADY_ORGANIZATION_NAME, 400);
                }
                const data = yield (0, organizationService_1.createOrganizationService)({
                    name,
                    description,
                    phone,
                    email,
                    userId: user.id,
                });
                return res.status(201).json({
                    isSuccess: true,
                    message: index_1.MESSEGES.ORGANIZATION_CREATED,
                    organization: data,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    getOrganization(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = req.user;
                if (!user) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.USER_UNAUTHORIZED, 401);
                }
                const userId = user.id;
                let organizations;
                if (user.account_type === "member") {
                    organizations = yield (0, organizationService_1.getOrganizationsForMember)(userId);
                }
                else {
                    organizations = yield (0, organizationService_1.getAllOrganization)("owner_id", userId);
                }
                return res.status(200).json({
                    isSuccess: true,
                    organizations,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    deleteOrganization(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const { organizationId } = req.params;
                const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
                const organization = yield (0, organizationService_1.getOrganizationService)("id", organizationId);
                if (!organization) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.ORGANIZATION_NOT_FOUND, 404);
                }
                if (organization.owner_id !== userId) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.NOT_ORGANIZATION_OWNER, 403);
                }
                const respone = yield (0, organizationService_1.deleteOrganizationService)(organizationId);
                return res.status(200).json({
                    isSuccess: true,
                    message: index_1.MESSEGES.ORGANIZATION_DELETED,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    updateOrganization(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                this.validate(organizationValidation_1.updateOrganizationSchema, req.body);
                const { organizationId, name, description } = req.body;
                const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
                if (!organizationId) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.ORGANIZATION_NOT_FOUND, 404);
                }
                const organization = yield (0, organizationService_1.getOrganizationService)("id", organizationId);
                if (organization.owner_id !== userId) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.NOT_ORGANIZATION_OWNER, 403);
                }
                if (!organization) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.ORGANIZATION_NOT_FOUND, 404);
                }
                const isUniqueName = yield (0, organizationService_1.isUpdateOrganizationNameUnique)(name, organizationId);
                if (!isUniqueName) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.ALREADY_ORGANIZATION_NAME, 400);
                }
                const updatedOrganization = yield (0, organizationService_1.updateOrganizationService)(organizationId, {
                    name,
                    description,
                });
                return res.status(200).json({
                    isSuccess: true,
                    message: index_1.MESSEGES.ORGANIZATION_UPDATED,
                    organization: updatedOrganization,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    subscriptionNotification(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(organizationValidation_1.getAllNotification, Object.assign({}, req.query));
                const { pageNo = 1, limit = 10 } = req.query;
                const pageNumber = parseInt(pageNo, 10);
                const limitNumber = parseInt(limit, 10);
                if (pageNumber < 1 || limitNumber < 5) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.PAGE_LIMIT, 400);
                }
                const user = req.user;
                if (!user) {
                    throw new erroHandler_1.AppError(index_1.MESSEGES.USER_UNAUTHORIZED, 401);
                }
                const { data, count } = yield (0, organizationService_1.getAllNotificationById)(user === null || user === void 0 ? void 0 : user.email, pageNumber, limitNumber);
                return res.status(200).json({
                    isSuccess: true,
                    data: data,
                    totalDocuments: count,
                });
            }
            catch (error) {
                const { statusCode, message } = (0, erroHandler_1.handleError)(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
}
exports.default = OrganizationController;
