import React, { useEffect, useState } from "react";
import TYPrintPreviewDialog, { SignatureBox, SignatureSection, TYPrintPage, TYPrintTitle} from "../../components/Dailog/TYPrintPreview";
import { Box, Typography } from "@mui/material";
import { useFundingHandover } from "../../features";
import dayjs from "dayjs";
/**
 * ## Deposit print preview
 * @param {Boolean} isOpen 
 * @param {Object} deposit
 * @param {Function} handleClose
 */
const FundHandOverPrintPreview = (props) => {
    const _id = props.data;
    const { getFundingHandoverDetail } = useFundingHandover();
    const [ data, setData ] = useState(null);

    useEffect(() => {
       if(props.isOpen){
            getFundingHandoverDetail(_id).then(data => {
                setData(data);
        });
       }
  }, [props.isOpen]);

    return (
        <TYPrintPreviewDialog
            open={props.isOpen}
            isOpen={props.isOpen}
            handleClose={props.handleClose}
        >
            <TYPrintPage>
                <Box sx={{ position: 'relative', height: '100%' }}>
                    <TYPrintTitle title="ရန်ပုံငွေလွှဲပြောင်းခြင်းစာချုပ်" />
                    {
                        data &&
                        <>
                         <Box sx={{display: 'grid', mt: '3px', gridTemplateColumns: 'repeat(3, 1fr)', justifyContent: 'center',}}>
                            <Box>
                                <Typography variant="h5">အလှူရှင်အမည်</Typography>
                                <Typography variant="h6">{data?.donor_name}</Typography><br/>
                            </Box>
                            <Box>
                                <Typography variant="h5">ကော်မတီအမည်</Typography>
                                <Typography variant="h6">{data?.committee.mm_committee_name}</Typography><br/>
                            </Box>
                            <Box>
                                <Typography variant="h5">ရုံးခွဲ</Typography>
                                <Typography variant="h6">{data?.committee.office.mm_name}</Typography><br/>
                            </Box>
                            <Box>
                                <Typography variant="h5">သက်ဝင်အဖွဲ့ဝင်</Typography>
                                <Typography variant="h6">{data?.member_count}</Typography><br/>
                            </Box>
                            <Box>
                                <Typography variant="h5">အဖွဲ့ဝင်တစ်ဦးစီအတွက် ပမာဏ</Typography>
                                <Typography variant="h6">{data?.amount_for_each_member}</Typography><br/>
                            </Box>
                            <Box>
                                <Typography variant="h5">လွှဲပြောင်းသည့်ပမာဏ</Typography>
                                <Typography variant="h6">{data?.handover_amount}</Typography><br/>
                            </Box>
                        </Box>

                        <Typography sx={{ borderTop: '1px solid #D6D6D6', borderBottom: '1px solid #D6D6D6', padding: '20px 0' }}>
                            ငွေ {data?.handover_amount} ကျပ် အား “ထွန်ယက် လီမိတက်” 
                            ထံမှ {dayjs(data?.approved_date).format("YYYY-MM-DD")} နေ့ တွင် လွှဲပြောင်း လက်ခံရရှိိပါသည်။ 
                            ထိုရန်ပုံငွေကို {data?.committee.mm_committee_name}  ကော်မတီထံ လွှဲပြောင်းပေးအပ်ပြီး ဖြစ်ပါသည်။
                        </Typography>
                        {/* <Box sx={{display: 'grid', mt: '1cm', gridTemplateColumns: 'repeat(3, 1fr)', justifyContent: 'center'}}>
                            <Box>
                                <Typography variant="h4">Approved Date</Typography>
                                <Typography variant="h6">{data?.approved_date}</Typography><br />
                            </Box>
                            <Box>
                                <Typography variant="h4">Approved by</Typography>
                                <Typography variant="h6">{data?.approved_by}</Typography><br />
                            </Box>
                            <Box>
                                <Typography variant="h4">Transferred Date</Typography>
                                <Typography variant="h6">{data?.transfered_date}</Typography><br/>
                            </Box>
                            <Box>
                                <Typography variant="h4">Transferred by</Typography>
                                <Typography variant="h6">{data?.transfered_by}</Typography><br/>
                            </Box>
                        </Box> */}
                        </>
                    }
                   

                    <Box sx={{ position: 'absolute', bottom: 0, width: '100%' }}>
                        <SignatureBox>
                        <SignatureSection signatureBy="လက်မှတ် (ထွန်ယက်)" infoList={['အမည်', 'မှတ်ပုံတင်အမှတ်', 'ဖုန်းနံပါတ်']} typoSx={{fontFamily: '"Poppins"'}}/>
              <SignatureSection signatureBy="လက်မှတ် (ကော်မတီ)" infoList={['အမည်', 'မှတ်ပုံတင်အမှတ်', 'ဖုန်းနံပါတ်']} typoSx={{fontFamily: '"Poppins"'}}/>
              <SignatureSection signatureBy="သက်သေခံလက်မှတ် (ထွန်ယက်)" infoList={['အမည်', 'မှတ်ပုံတင်အမှတ်', 'ဖုန်းနံပါတ်']} typoSx={{fontFamily: '"Poppins"'}}/>
              <SignatureSection signatureBy="သက်သေခံလက်မှတ် (ကော်မတီ)" infoList={['အမည်', 'မှတ်ပုံတင်အမှတ်', 'ဖုန်းနံပါတ်']} typoSx={{fontFamily: '"Poppins"'}}/>
                        </SignatureBox>
                    </Box>
                </Box>
            </TYPrintPage>
        </TYPrintPreviewDialog>
    )
}

export default FundHandOverPrintPreview;