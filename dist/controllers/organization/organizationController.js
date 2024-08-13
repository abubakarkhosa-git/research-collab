var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { AppError, handleError } from "../../utils/erroHandler.js";
import { createOrganizationSchema, getAllNotification, updateOrganizationSchema, } from "../../services/organization/organizationValidation.js";
import { createOrganizationService, deleteOrganizationService, getAllNotificationById, getAllOrganization, getOrganizationService, getOrganizationsForMember, isOrganizationExists, isOrganizationNameUnique, isUpdateOrganizationNameUnique, updateOrganizationService, } from "../../services/organization/organizationService.js";
import { MESSEGES } from "../../constants/index.js";
class OrganizationController {
    validate(schema, data) {
        const { error } = schema.validate(data);
        if (error) {
            throw new AppError(error.details[0].message, 400);
        }
    }
    createOrganization(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(createOrganizationSchema, req.body);
                const { name, description, phone, email } = req.body;
                const user = req.user;
                if (!user) {
                    throw new AppError(MESSEGES.USER_UNAUTHORIZED, 401);
                }
                const userHasOrganization = yield isOrganizationExists(user.id);
                if (userHasOrganization) {
                    throw new AppError(MESSEGES.ORGANIZATION_ALREADY_EXISTS, 400);
                }
                const isUniqueName = yield isOrganizationNameUnique(name);
                if (!isUniqueName) {
                    throw new AppError(MESSEGES.ALREADY_ORGANIZATION_NAME, 400);
                }
                const data = yield createOrganizationService({
                    name,
                    description,
                    phone,
                    email,
                    userId: user.id,
                });
                return res.status(201).json({
                    isSuccess: true,
                    message: MESSEGES.ORGANIZATION_CREATED,
                    organization: data,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    getOrganization(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = req.user;
                if (!user) {
                    throw new AppError(MESSEGES.USER_UNAUTHORIZED, 401);
                }
                const userId = user.id;
                let organizations;
                if (user.account_type === "member") {
                    organizations = yield getOrganizationsForMember(userId);
                }
                else {
                    organizations = yield getAllOrganization("owner_id", userId);
                }
                return res.status(200).json({
                    isSuccess: true,
                    organizations,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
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
                const organization = yield getOrganizationService("id", organizationId);
                if (!organization) {
                    throw new AppError(MESSEGES.ORGANIZATION_NOT_FOUND, 404);
                }
                if (organization.owner_id !== userId) {
                    throw new AppError(MESSEGES.NOT_ORGANIZATION_OWNER, 403);
                }
                const respone = yield deleteOrganizationService(organizationId);
                return res.status(200).json({
                    isSuccess: true,
                    message: MESSEGES.ORGANIZATION_DELETED,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    updateOrganization(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                this.validate(updateOrganizationSchema, req.body);
                const { organizationId, name, description } = req.body;
                const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
                if (!organizationId) {
                    throw new AppError(MESSEGES.ORGANIZATION_NOT_FOUND, 404);
                }
                const organization = yield getOrganizationService("id", organizationId);
                if (organization.owner_id !== userId) {
                    throw new AppError(MESSEGES.NOT_ORGANIZATION_OWNER, 403);
                }
                if (!organization) {
                    throw new AppError(MESSEGES.ORGANIZATION_NOT_FOUND, 404);
                }
                const isUniqueName = yield isUpdateOrganizationNameUnique(name, organizationId);
                if (!isUniqueName) {
                    throw new AppError(MESSEGES.ALREADY_ORGANIZATION_NAME, 400);
                }
                const updatedOrganization = yield updateOrganizationService(organizationId, {
                    name,
                    description,
                });
                return res.status(200).json({
                    isSuccess: true,
                    message: MESSEGES.ORGANIZATION_UPDATED,
                    organization: updatedOrganization,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
    subscriptionNotification(req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.validate(getAllNotification, Object.assign({}, req.query));
                const { pageNo = 1, limit = 10 } = req.query;
                const pageNumber = parseInt(pageNo, 10);
                const limitNumber = parseInt(limit, 10);
                if (pageNumber < 1 || limitNumber < 5) {
                    throw new AppError(MESSEGES.PAGE_LIMIT, 400);
                }
                const user = req.user;
                if (!user) {
                    throw new AppError(MESSEGES.USER_UNAUTHORIZED, 401);
                }
                const { data, count } = yield getAllNotificationById(user === null || user === void 0 ? void 0 : user.email, pageNumber, limitNumber);
                return res.status(200).json({
                    isSuccess: true,
                    data: data,
                    totalDocuments: count,
                });
            }
            catch (error) {
                const { statusCode, message } = handleError(error);
                return res.status(statusCode).json({ isSuccess: false, message });
            }
        });
    }
}
export default OrganizationController;
