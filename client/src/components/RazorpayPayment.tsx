import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { CreditCard, IndianRupee, Shield, CheckCircle, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

declare global {
    interface Window {
        Razorpay: any;
    }
}

interface PaymentProps {
    studentId: string;
    studentName: string;
    feeAmount: number;
    feeType: string;
    onSuccess?: (paymentId: string) => void;
    onClose?: () => void;
}

export function RazorpayPayment({ studentId, studentName, feeAmount, feeType, onSuccess, onClose }: PaymentProps) {
    const [isProcessing, setIsProcessing] = useState(false);
    const { toast } = useToast();

    const createOrderMutation = useMutation({
        mutationFn: async () => {
            return apiRequest("POST", "/api/payments/create-order", {
                amount: feeAmount * 100, // Razorpay expects amount in paise
                currency: "INR",
                studentId,
                feeType,
            });
        },
    });

    const verifyPaymentMutation = useMutation({
        mutationFn: async (data: { orderId: string; paymentId: string; signature: string }) => {
            return apiRequest("POST", "/api/payments/verify", data);
        },
    });

    const loadRazorpayScript = (): Promise<boolean> => {
        return new Promise((resolve) => {
            if (window.Razorpay) {
                resolve(true);
                return;
            }
            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handlePayment = async () => {
        setIsProcessing(true);
        try {
            const loaded = await loadRazorpayScript();
            if (!loaded) {
                toast({ title: "Error", description: "Failed to load payment gateway", variant: "destructive" });
                return;
            }

            const orderResponse = await createOrderMutation.mutateAsync();
            const order = await orderResponse.json();

            const options = {
                key: order.keyId,
                amount: feeAmount * 100,
                currency: "INR",
                name: "Smart School",
                description: `${feeType} Fee Payment`,
                order_id: order.orderId,
                handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
                    try {
                        await verifyPaymentMutation.mutateAsync({
                            orderId: response.razorpay_order_id,
                            paymentId: response.razorpay_payment_id,
                            signature: response.razorpay_signature,
                        });
                        toast({ title: "Payment Successful", description: `Payment ID: ${response.razorpay_payment_id}` });
                        onSuccess?.(response.razorpay_payment_id);
                    } catch {
                        toast({ title: "Verification Failed", description: "Payment verification failed", variant: "destructive" });
                    }
                },
                prefill: { name: studentName },
                theme: { color: "#3b82f6" },
                modal: { ondismiss: () => { setIsProcessing(false); onClose?.(); } },
            };

            const razorpay = new window.Razorpay(options);
            razorpay.open();
        } catch {
            toast({ title: "Error", description: "Failed to initiate payment", variant: "destructive" });
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <Card className="max-w-md">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5" />Online Fee Payment</CardTitle>
                <CardDescription>Secure payment via Razorpay</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <div className="flex justify-between"><span className="text-muted-foreground">Student</span><span className="font-medium">{studentName}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Fee Type</span><span className="font-medium">{feeType}</span></div>
                    <div className="flex justify-between text-lg"><span className="text-muted-foreground">Amount</span><span className="font-bold flex items-center"><IndianRupee className="h-4 w-4" />{feeAmount.toLocaleString()}</span></div>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground"><Shield className="h-4 w-4" />Secured by Razorpay • 256-bit encryption</div>
                <Button onClick={handlePayment} disabled={isProcessing} className="w-full">
                    {isProcessing ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Processing...</> : <>Pay ₹{feeAmount.toLocaleString()}</>}
                </Button>
                <div className="flex justify-center gap-2">
                    <Badge variant="outline">UPI</Badge><Badge variant="outline">Cards</Badge><Badge variant="outline">NetBanking</Badge><Badge variant="outline">Wallets</Badge>
                </div>
            </CardContent>
        </Card>
    );
}

export default RazorpayPayment;
