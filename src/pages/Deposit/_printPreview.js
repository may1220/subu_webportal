import { Typography } from "@mui/material";
import { Box } from "@mui/system";
import dayjs from "dayjs";
import React from "react";
import TYPrintPreviewDialog, { SignatureBox, TYPrintPage, TYPrintTitle, SignatureSection } from "../../components/Dailog/TYPrintPreview";
import { formatVal } from "../../utils/string";

/**
 * ## Deposit print preview
 * @param {Boolean} isOpen 
 * @param {Object} deposit
 * @param {Function} handleClose
 */
const DepositPrintPreview = (props) => {
    const {deposit} = props;
    const upperGrid = [
        ['Village Committee Name (EN)', deposit?.committee.en_committee_name ?? ''],
        ['Village Committee Name (MM)', deposit?.committee.mm_committee_name ?? ''],
        ['Deposit ID Number', deposit?.deposit_id ?? deposit?.ref_id ?? ''],
        ['Committee Contact Number', deposit?.committee.username ?? ''],
        ['Connected Office', deposit?.office.mm_name ?? ''],
        ['Location', deposit?.office.location ?? '']
    ];

    const lowerGrid = [
        ['Deposit Cash Amount', deposit?.cash_amount ?? ''],
        ['Received Method', deposit?.received_method ?? ''],
        ['Exchange Rate', deposit?.exchange_rate ?? ''],
        ['Credit Point Issue', deposit?.credit_point ?? ''],
        ['Deposit Date & Time', formatVal(deposit?.deposit_date, 'date') ?? ''],
        ['Cash Collection Date', dayjs(deposit?.cash_collection_date)?.format('YYYY/MM/DD') ?? ''],
        ['Next Deposit Date', dayjs(deposit?.next_deposit_date)?.format('YYYY/MM/DD') ?? '']
    ];

    return (
        <TYPrintPreviewDialog 
            open={props.isOpen}
            isOpen={props.isOpen} 
            handleClose={props.handleClose} 
        >
            <TYPrintPage>
                <Box sx={{position: 'relative', height: '100%'}}>
                    <TYPrintTitle title="Deposit Detail"/>
                    <GridView dataSource={upperGrid}/>
                    <div style={{height: '2px', borderBottom: '1px dashed rgba(153, 153, 153, 0.4)', margin: '1cm 0'}}/>
                    <GridView dataSource={lowerGrid}/>
                    <Box sx={{position: 'absolute', bottom: 0, width: '100%'}}>
                        <SignatureBox>
                            <SignatureSection signatureBy="Signature (Tun Yat)" infoList={['Name', 'NRC Number', 'Phone Number']}/>
                            <SignatureSection signatureBy="Signature (Committee)" infoList={['Name', 'NRC Number', 'Phone Number']}/>
                            <SignatureSection signatureBy="Witness Signature (Tun Yat)" infoList={['Name', 'NRC Number', 'Phone Number']}/>
                            <SignatureSection signatureBy="Witness Signature (Committee)" infoList={['Name', 'NRC Number', 'Phone Number']}/>
                        </SignatureBox>
                    </Box>
                </Box>
            </TYPrintPage>
        </TYPrintPreviewDialog>
    )
}

/**
 * @param {Array} dataSource Two dimemsional array
 * @returns 
 */
const GridView = ({dataSource}) => {
    return (
        <Box sx={{display: 'grid', rowGap: '20px', gridTemplateColumns: 'repeat(3, 1fr)', justifyContent: 'center'}}>
            {
                dataSource.map(data => {
                    return (
                        <Box key={data[0]}>
                            <Typography variant="caption" sx={{m: 0}}>{data[0]}</Typography>
                            <Typography sx={{m: 0, fontSize: 12}}>{data[1]}</Typography>
                        </Box>
                    )
                })
            }
        </Box>
    )
}

export default DepositPrintPreview;