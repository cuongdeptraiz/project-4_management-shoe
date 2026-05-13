import crypto from "crypto";
import qs from "qs";

interface VNPayConfig {
  vnp_TmnCode: string;
  vnp_HashSecret: string;
  vnp_Url: string;
  vnp_ReturnUrl: string;
  vnp_Api: string;
}

const config: VNPayConfig = {
  vnp_TmnCode: process.env.VNPAY_TMN_CODE!,
  vnp_HashSecret: process.env.VNPAY_HASH_SECRET!,
  vnp_Url:
    process.env.VNPAY_URL ||
    "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
  vnp_ReturnUrl: process.env.VNPAY_RETURN_URL!,
  vnp_Api:
    process.env.VNPAY_API ||
    "https://sandbox.vnpayment.vn/merchant_webapi/api/transaction",
};

/* ============================= */
/*        HELPER FUNCTIONS       */
/* ============================= */

/**
 * Sắp xếp object theo key và encode value theo chuẩn VNPAY
 * (encodeURIComponent với %20 → +)
 */
function sortObject(obj: Record<string, any>): Record<string, string> {
  const sorted: Record<string, string> = {};
  const keys = Object.keys(obj).sort();
  for (const key of keys) {
    sorted[encodeURIComponent(key)] = encodeURIComponent(String(obj[key])).replace(/%20/g, "+");
  }
  return sorted;
}

function formatDate(date: Date): string {
  return (
    date.getFullYear().toString() +
    ("0" + (date.getMonth() + 1)).slice(-2) +
    ("0" + date.getDate()).slice(-2) +
    ("0" + date.getHours()).slice(-2) +
    ("0" + date.getMinutes()).slice(-2) +
    ("0" + date.getSeconds()).slice(-2)
  );
}

function formatRequestId(date: Date): string {
  return (
    ("0" + date.getHours()).slice(-2) +
    ("0" + date.getMinutes()).slice(-2) +
    ("0" + date.getSeconds()).slice(-2)
  );
}

/* ============================= */
/*       CREATE PAYMENT URL      */
/* ============================= */

export function createVNPayUrl(params: {
  orderId: string;
  amount: number;
  orderInfo: string;
  ipAddr: string;
  bankCode?: string;
  locale?: string;
}): string {
  const { orderId, amount, orderInfo, ipAddr, bankCode, locale = "vn" } = params;

  const createDate = formatDate(new Date());

  let vnp_Params: Record<string, any> = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: config.vnp_TmnCode,
    vnp_Locale: locale,
    vnp_CurrCode: "VND",
    vnp_TxnRef: orderId,
    vnp_OrderInfo: orderInfo,
    vnp_OrderType: "other",
    vnp_Amount: amount * 100, // BẮT BUỘC nhân 100
    vnp_ReturnUrl: config.vnp_ReturnUrl,
    vnp_IpAddr: ipAddr,
    vnp_CreateDate: createDate,
  };

  if (bankCode) {
    vnp_Params["vnp_BankCode"] = bankCode;
  }

  vnp_Params = sortObject(vnp_Params);

  // encode: false vì sortObject đã encode value rồi
  const signData = qs.stringify(vnp_Params, { encode: false });

  const hmac = crypto.createHmac("sha512", config.vnp_HashSecret);
  const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

  vnp_Params["vnp_SecureHash"] = signed;

  const paymentUrl =
    config.vnp_Url + "?" + qs.stringify(vnp_Params, { encode: false });

  return paymentUrl;
}

/* ============================= */
/*       VERIFY CALLBACK         */
/* ============================= */

export function verifyVNPayCallback(vnpParams: Record<string, any>): {
  isValid: boolean;
  data: {
    orderId: string;
    amount: number;
    responseCode: string;
    transactionNo: string;
    bankCode: string;
    payDate: string;
  };
} {
  const secureHash = vnpParams["vnp_SecureHash"];

  // Không mutate tham số gốc
  const paramsToVerify = { ...vnpParams };
  delete paramsToVerify["vnp_SecureHash"];
  delete paramsToVerify["vnp_SecureHashType"];

  const sortedParams = sortObject(paramsToVerify);

  // encode: false vì sortObject đã encode value rồi
  const signData = qs.stringify(sortedParams, { encode: false });

  const hmac = crypto.createHmac("sha512", config.vnp_HashSecret);
  const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

  const isValid = secureHash === signed;

  return {
    isValid,
    data: {
      orderId: paramsToVerify["vnp_TxnRef"],
      amount: Number(paramsToVerify["vnp_Amount"]) / 100,
      responseCode: paramsToVerify["vnp_ResponseCode"],
      transactionNo: paramsToVerify["vnp_TransactionNo"] || "",
      bankCode: paramsToVerify["vnp_BankCode"] || "",
      payDate: paramsToVerify["vnp_PayDate"] || "",
    },
  };
}

/* ============================= */
/*      QUERY TRANSACTION        */
/* ============================= */

/**
 * Truy vấn kết quả thanh toán từ VNPAY
 * @param orderId  - Mã đơn hàng (vnp_TxnRef)
 * @param transDate - Ngày tạo giao dịch định dạng YYYYMMDDHHmmss
 * @param ipAddr   - IP của máy chủ gọi API
 */
export async function queryVNPayTransaction(params: {
  orderId: string;
  transDate: string;
  ipAddr: string;
}): Promise<any> {
  const { orderId, transDate, ipAddr } = params;
  const date = new Date();
  const createDate = formatDate(date);
  const requestId = formatRequestId(date);

  const version = "2.1.0";
  const command = "querydr";
  const orderInfo = "Truy van GD ma:" + orderId;

  // Chuỗi ký theo đúng thứ tự VNPAY quy định
  const data = [
    requestId,
    version,
    command,
    config.vnp_TmnCode,
    orderId,
    transDate,
    createDate,
    ipAddr,
    orderInfo,
  ].join("|");

  const hmac = crypto.createHmac("sha512", config.vnp_HashSecret);
  const secureHash = hmac.update(Buffer.from(data, "utf-8")).digest("hex");

  const body = {
    vnp_RequestId: requestId,
    vnp_Version: version,
    vnp_Command: command,
    vnp_TmnCode: config.vnp_TmnCode,
    vnp_TxnRef: orderId,
    vnp_OrderInfo: orderInfo,
    vnp_TransactionDate: transDate,
    vnp_CreateDate: createDate,
    vnp_IpAddr: ipAddr,
    vnp_SecureHash: secureHash,
  };

  const response = await fetch(config.vnp_Api, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  return response.json();
}

/* ============================= */
/*       REFUND TRANSACTION      */
/* ============================= */

/**
 * Hoàn tiền giao dịch VNPAY
 * @param transType - "02": hoàn toàn phần | "03": hoàn một phần
 */
export async function refundVNPayTransaction(params: {
  orderId: string;
  amount: number;
  transDate: string;
  transType: "02" | "03";
  transactionNo: string;
  createdBy: string;
  ipAddr: string;
}): Promise<any> {
  const { orderId, amount, transDate, transType, transactionNo, createdBy, ipAddr } = params;
  const date = new Date();
  const createDate = formatDate(date);
  const requestId = formatRequestId(date);

  const version = "2.1.0";
  const command = "refund";
  const orderInfo = "Hoan tien GD ma:" + orderId;
  const vnp_Amount = amount * 100; // BẮT BUỘC nhân 100

  // Chuỗi ký theo đúng thứ tự VNPAY quy định
  const data = [
    requestId,
    version,
    command,
    config.vnp_TmnCode,
    transType,
    orderId,
    vnp_Amount,
    transactionNo,
    transDate,
    createdBy,
    createDate,
    ipAddr,
    orderInfo,
  ].join("|");

  const hmac = crypto.createHmac("sha512", config.vnp_HashSecret);
  const secureHash = hmac.update(Buffer.from(data, "utf-8")).digest("hex");

  const body = {
    vnp_RequestId: requestId,
    vnp_Version: version,
    vnp_Command: command,
    vnp_TmnCode: config.vnp_TmnCode,
    vnp_TransactionType: transType,
    vnp_TxnRef: orderId,
    vnp_Amount: vnp_Amount,
    vnp_TransactionNo: transactionNo,
    vnp_CreateBy: createdBy,
    vnp_OrderInfo: orderInfo,
    vnp_TransactionDate: transDate,
    vnp_CreateDate: createDate,
    vnp_IpAddr: ipAddr,
    vnp_SecureHash: secureHash,
  };

  const response = await fetch(config.vnp_Api, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  return response.json();
}