import Foundation
import Capacitor
import AuthenticationServices
import StoreKit

/// Capacitor 原生桥接插件 - 处理 Sign in with Apple、IAP、推送通知
@objc public class CapacitorBridge: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "CapacitorBridge"
    public let jsName = "CapacitorBridge"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "signInWithApple", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchaseProduct", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restorePurchases", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getProducts", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "registerForPushNotifications", returnType: CAPPluginReturnPromise),
    ]

    private var purchaseContinuation: ((Result<String, Error>) -> Void)?

    // MARK: - Sign in with Apple

    @objc func signInWithApple(_ call: CAPPluginCall) {
        if #available(iOS 13.0, *) {
            let provider = ASAuthorizationAppleIDProvider()
            let request = provider.createRequest()
            request.requestedScopes = [.fullName, .email]

            let controller = ASAuthorizationController(authorizationRequests: [request])
            controller.delegate = self
            controller.presentationContextProvider = self
            controller.performRequests()
        } else {
            call.reject("Sign in with Apple 需要 iOS 13.0 或更高版本")
        }
    }

    // MARK: - In-App Purchase

    @objc func getProducts(_ call: CAPPluginCall) {
        guard let productIds = call.getArray("productIds", String.self) else {
            call.reject("缺少 productIds 参数")
            return
        }

        Task {
            do {
                let products = try await Product.products(for: productIds)
                let productData = products.map { product -> [String: Any] in
                    return [
                        "id": product.id,
                        "title": product.displayName,
                        "description": product.description,
                        "price": product.price.description,
                        "priceLocale": product.priceFormatStyle.locale.identifier,
                        "type": product.type == .autoRenewable ? "subscription" : "consumable",
                    ]
                }
                call.resolve(["products": productData])
            } catch {
                call.reject("获取产品信息失败: \(error.localizedDescription)")
            }
        }
    }

    @objc func purchaseProduct(_ call: CAPPluginCall) {
        guard let productId = call.getString("productId") else {
            call.reject("缺少 productId 参数")
            return
        }

        Task {
            do {
                guard let product = try await Product.products(for: [productId]).first else {
                    call.reject("未找到该产品")
                    return
                }

                let result = try await product.purchase()
                switch result {
                case .success(let verification):
                    switch verification {
                    case .verified(let transaction):
                        // 发送收据到后端验证
                        let receipt = try await self.getReceiptData()
                        call.resolve([
                            "success": true,
                            "transactionId": String(transaction.id),
                            "receipt": receipt,
                        ])
                        await transaction.finish()
                    case .unverified(_, let error):
                        call.reject("交易验证失败: \(error.localizedDescription)")
                    }
                case .userCancelled:
                    call.resolve(["success": false, "cancelled": true])
                case .pending:
                    call.resolve(["success": false, "pending": true])
                @unknown default:
                    call.reject("未知的购买状态")
                }
            } catch {
                call.reject("购买失败: \(error.localizedDescription)")
            }
        }
    }

    @objc func restorePurchases(_ call: CAPPluginCall) {
        Task {
            do {
                var restoredProducts: [[String: Any]] = []

                for await result in Transaction.currentEntitlements {
                    if case .verified(let transaction) = result {
                        restoredProducts.append([
                            "productId": transaction.productID,
                            "transactionId": String(transaction.id),
                            "expirationDate": transaction.expirationDate?.ISO8601Format() ?? "",
                        ])
                    }
                }

                call.resolve([
                    "success": true,
                    "products": restoredProducts,
                ])
            } catch {
                call.reject("恢复购买失败: \(error.localizedDescription)")
            }
        }
    }

    private func getReceiptData() throws -> String {
        guard let receiptURL = Bundle.main.appStoreReceiptURL,
              let receiptData = try? Data(contentsOf: receiptURL) else {
            throw NSError(domain: "CapacitorBridge", code: -1, userInfo: [NSLocalizedDescriptionKey: "无法获取收据数据"])
        }
        return receiptData.base64EncodedString()
    }

    // MARK: - Push Notifications

    @objc func registerForPushNotifications(_ call: CAPPluginCall) {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { granted, error in
            if let error = error {
                call.reject("请求通知权限失败: \(error.localizedDescription)")
                return
            }

            DispatchQueue.main.async {
                UIApplication.shared.registerForRemoteNotifications()
                call.resolve(["granted": granted])
            }
        }
    }
}

// MARK: - ASAuthorizationControllerDelegate

extension CapacitorBridge: ASAuthorizationControllerDelegate {
    @available(iOS 13.0, *)
    public func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        if let credential = authorization.credential as? ASAuthorizationAppleIDCredential {
            let userId = credential.user
            let email = credential.email
            let fullName = credential.fullName
            let identityToken = credential.identityToken.flatMap { String(data: $0, encoding: .utf8) }
            let authorizationCode = credential.authorizationCode.flatMap { String(data: $0, encoding: .utf8) }

            var name = ""
            if let givenName = fullName?.givenName, let familyName = fullName?.familyName {
                name = "\(familyName)\(givenName)"
            }

            notifyListeners("signInWithApple", data: [
                "userId": userId,
                "email": email ?? "",
                "name": name,
                "identityToken": identityToken ?? "",
                "authorizationCode": authorizationCode ?? "",
            ])
        }
    }

    @available(iOS 13.0, *)
    public func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        notifyListeners("signInWithApple", data: [
            "error": error.localizedDescription,
        ])
    }
}

// MARK: - ASAuthorizationControllerPresentationContextProviding

extension CapacitorBridge: ASAuthorizationControllerPresentationContextProviding {
    @available(iOS 13.0, *)
    public func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor {
        return self.bridge?.webView?.window ?? UIWindow()
    }
}
