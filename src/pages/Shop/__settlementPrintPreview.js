import React from "react";
import TYPrintPreviewDialog, { TYPrintPage, TYPrintTitle, SignatureSection, SignatureBox } from "../../components/Dailog/TYPrintPreview";
import { Box } from "@mui/system";
import { Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material";
//import { ShadowBox } from "../../components";
import dayjs from "dayjs";
import { formatVal } from '../../utils/string';
import { useConfirmDialog } from "../../providers";
import { useSettlement, useShop } from "../../features";
import CreateSettlementDialog from "./__createSettlement";

const invoiceColumnName = ["Invoice ID", "Credit Point Amount", "Cash Down Amount", "Total Amount", "Date"];

const createData = (invoice = {}) => {
    return [
        invoice.invoice_id,
        formatVal(invoice.point_pay_amount, "number"),
        formatVal(invoice.cash_down_amount, "number"),
        formatVal(invoice.total_amount, "number"),
        formatVal(invoice.created_at, 'date')
    ];
}

/**
 * ## SettlementPrintPreview
 * @param {Boolean} isOpen 
 * @param {Event} handleClose
 * @param {Object} settlement
 * @param {Object} shop
 * @param {Event} onActionSuccess
 * @returns 
 */
const SettlementPrintPreview = (props) => {
    const [dialogProps, setDialogProps] = React.useState({ shop: {}, isOpen: false, mode: 'view' });
    const { showConfirmDialog, ConfirmDialog } = useConfirmDialog();
    const { shop, settlement } = props;
    const { getUnsettledInvoices } = useShop();
    const [invoices, setInvoices] = React.useState([]);
    const [subtotal, setSubtotal] = React.useState(0);

    const { completeSettlement } = useSettlement();

    const handleComplete = () => {
        showConfirmDialog({
            type: 'warning',
            title: 'Complete settlement ?',
            description: `Are you sure you wanna complete settlement of ${shop?.mm_name} Shop ?`,
            handleConfirm: () => completeSettlement(settlement._id).then(() =>{
                                                                            props.handleClose();
                                                                            props.onActionSuccess && props.onActionSuccess();
                                                                        })
        })
    };

    const handleEditOpen = () => {
        setDialogProps({ shop: shop, isOpen: true, mode: 'edit', settlement: settlement })
    };

    React.useEffect(() => {
        if (!shop._id || !props.settlement?._id) {
            return;
        }

        const controller = new AbortController();
        getUnsettledInvoices(shop._id, false, props.settlement._id, { signal: controller.signal })
            .then(data => {
                setInvoices(data);
                const subtotal = getSubTotalAmount(data);
                setSubtotal(subtotal);
            });

        return () => controller.abort();
    }, [props.settlement]);

    const getSubTotalAmount = (invoices = []) => {
        return invoices.reduce((subtotal, invoice) => {
            subtotal += (invoice.point_pay_amount + invoice.cash_down_amount);
            return subtotal;
        }, 0);
    }

    return (
        shop && settlement &&
        <TYPrintPreviewDialog
            isOpen={props.isOpen}
            handleClose={props.handleClose}
            actionButtonList={[
                settlement?.status == 'draft' &&
                <Button key="1" variant="contained" onClick={handleEditOpen}>Edit</Button>,
                settlement?.status == 'draft' &&
                <Button key="2" variant="contained" onClick={handleComplete}>Complete</Button>,
            ]}
        >
            {
                dialogProps.isOpen &&
                <CreateSettlementDialog
                    dialogProps={dialogProps}
                    handleClose={() => {setDialogProps({
                        shop: {}, isOpen: false, mode: 'view'
                        }); props.handleClose();}
                    }
                />
            }
            <ConfirmDialog />
            <TYPrintPage curPage={1} totalPage={invoices.length+1}>
                <Box sx={{ position: 'relative', height: '100%' }}>
                    <TYPrintTitle title="ငွေစာရင်းရှင်းတမ်းစာချုပ််" />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: '50px' }}>
                        <Box>
                            <Typography variant="h4">ငွေစာရင်းရှင်းရန် -</Typography>
                            <Typography variant="h5">{shop.mm_name}</Typography><br />
                            <Typography variant="caption">ဆိုင်လိပ်စာ - {shop.address}, {shop.region.mm_name}</Typography><br />
                            <Typography variant="caption">ဆက်သွယ်ရန်ဖုန်းနံပါတ် - {shop.phone_number}</Typography>
                        </Box>
                        <Box>
                            <Typography variant="h5">ငွေစာရင်းရှင်းတမ်း အမှတ်စဥ် - {props.settlement.settlement_id}</Typography>
                            <Typography variant="h5">ငွေစာရင်းရှင်းသည့်နေ့စွဲ - {dayjs().format("YYYY-MM-DD")}</Typography>
                        </Box>
                    </Box>
                    <Typography sx={{ borderTop: '1px solid #D6D6D6', borderBottom: '1px solid #D6D6D6', padding: '20px 0' }}>
                        {shop.mm_name} ဆိုင်သည် စုစုပေါင်း {formatVal(subtotal, "number")} ကျပ် ရောင်းရပြီး ထိုထဲမှ {formatVal(settlement.settled_amount, "number")} ကျပ်
                        ကို “ထွန်ယက် လီမိတက်” သို့လာရောက်ငွေစာရင်း ရှင်းပါသည်။ {formatVal(settlement.commission_amount, "number")} ကျပ် 
                        လျှော့စျေးပေးရသောကြောင့် အမှန်တကယ်ရှင်းရမည့်ငွေမှာ {formatVal(settlement.settled_amount - settlement.commission_amount, "number")} ကျပ် ဖြစ်ပါသည်။
                    </Typography>
                    <Box sx={{ position: 'absolute', bottom: 0, width: '100%' }}>
                        <SignatureBox>
                            <SignatureSection signatureBy="လက်မှတ် (ထွန်ယက်)" infoList={["အမည်", "ရာထူး", "ဖုန်းနံပါတ်"]} />
                            <SignatureSection signatureBy="လက်မှတ်် (‌ဆိုင်ပိုင်ရှင်)" infoList={["အမည်", "မှတ်ပုံတင်အမှတ်", "ဖုန်းနံပါတ်"]} />
                        </SignatureBox>
                    </Box>
                </Box>
            </TYPrintPage>
            {
                getSplittedInvoicePages(invoices).map((invoicePage, index1) => {
                    return (
                        <TYPrintPage key={index1} curPage={index1+2} totalPage={invoices.length+1}>
                            {index1 == 0 && <TYPrintTitle title="Invoice List To Settle" />}
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            {
                                                invoiceColumnName.map((colName, index2) => <TableCell key={colName + index2}>{colName}</TableCell>)
                                            }
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {
                                            invoicePage.map((invoices, index3) => {
                                                return (
                                                    <TableRow key={index3}>
                                                        {
                                                            createData(invoices).map(invoiceVal => <TableCell key={index3 + invoiceVal}>{invoiceVal}</TableCell>)
                                                        }
                                                    </TableRow>
                                                )
                                            })
                                        }
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </TYPrintPage>
                    )
                })
            }
        </TYPrintPreviewDialog>
    )
}

// const AlignText = ({ title, value }) => {
//     return (
//         <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
//             <Typography variant="h5" sx={{ margin: 0 }}>{title}</Typography>
//             <Typography variant="caption">{value}</Typography>
//         </Box>
//     )
// }

const getSplittedInvoicePages = (invoices) => {
    const INVOICES_PER_PAGE = 13;
    const invoicePages = [];
    function getStartAndEndIndexList() {
        let start = 0, end = -1;
        const invoiceLength = invoices.length;
        const noOfPage = Math.ceil(invoiceLength / INVOICES_PER_PAGE);
        const output = [];

        for (let i = 0; i < noOfPage; i++) {
            end = (end + INVOICES_PER_PAGE) > invoiceLength - 1 ? invoiceLength - 1 : (end + INVOICES_PER_PAGE);
            output.push([start, end]);
            start = (end + 1);
        }
        return output;
    }

    const startAndEndIndexList = getStartAndEndIndexList();
    startAndEndIndexList.forEach(([start, end]) => {
        let invoicePage = [];
        for (let i = start; i <= end; i++) {
            invoicePage.push(invoices[i]);
        }
        invoicePages.push(invoicePage);
    });

    return invoicePages;
}

export default SettlementPrintPreview;