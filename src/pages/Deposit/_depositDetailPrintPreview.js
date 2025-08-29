import { Box } from "@mui/system";
import React from "react";
import TYPrintPreviewDialog, { SignatureBox, TYPrintPage, TYPrintTitle, SignatureSection } from "../../components/Dailog/TYPrintPreview";
import { formatVal } from "../../utils/string";
import dayjs from "dayjs";
import { Grid, Typography } from "@mui/material";
import { useMetaData } from "../../features";

/**
 * ## Deposit print preview
 * @param {Boolean} isOpen
 * @param {Object} deposit
 * @param {Function} handleClose
 */
const DepositDetailPrintPreview = (props) => {
  const data = props.data;
  const [multiDonorText, subMultiDonorText] = React.useState('');
  const { donors, refreshMetaData } = useMetaData();

  const phraseComitteeAddress = (region, township, village_tract) => {
    return (village_tract + ", " + township + ", " + region)
  }

  const phraseMutiDonorText = (cash_details_object) => {
    let text = '';
    let cash_details_arr = Object.entries(cash_details_object) ?? [];
    let combined_txt = '';

    if (cash_details_arr.length > 1) {
      cash_details_arr.map(([key, value], index) => {

        let val = value.toLocaleString();
        if (index + 1 !== cash_details_arr.length) {
          if (index === cash_details_arr.length - 2) {
            combined_txt = `${combined_txt} ${key} မှ ${val} ကျပ်`;
          } else {
            combined_txt = `${combined_txt} ${key} မှ ${val} ကျပ် ၊`;
          }
        } else {
          combined_txt = `${combined_txt} နှင့် ${key} မှ ${val} ကျပ် တို့ စုပေါင်း`
        }
      })
      text = `* ထို စရံငွေ ${data?.cash_amount.toLocaleString()}ကျပ် သည် ${combined_txt}လက်ခံရရှိထားခြင်းဖြစ်ပါသည်။`
    } else if (cash_details_arr.length === 1) {
      cash_details_arr.map(([key, val]) => {
        let value = val.toLocaleString();
        combined_txt = `${key} မှ ${value} ကျပ် ကို`
      });
      text = `* ထို စရံငွေ ${data?.cash_amount.toLocaleString()}ကျပ် သည် ${combined_txt}လက်ခံရရှိထားခြင်းဖြစ်ပါသည်။`
    }
    subMultiDonorText(text);
  }

  const infoGrid = {
    committee: [
      ['ကော်မတီကုဒ်', data?.code ?? ''],
      ['ကော်မတီအမည်', data?.mm_committee_name ?? ''],
      ['ဆက်သွယ်ရန်ဖုန်းနံပါတ်', data?.committee.username ?? ''],
      ['လိပ်စာ', phraseComitteeAddress(data?.mm_region_name, data?.mm_township_name, data?.mm_village_track_name) ?? '']
    ],
    office: [
      ['ဝန်ဆောင်မှုဗဟို', data?.office.mm_name ?? ''],
      ['ငွေကြေး', 'ကျပ်'],
    ]
  };

  // const depositGrid = [
  //   ['အချိန်', formatVal(data?.deposit_date, 'date') ?? ''],
  //   ['ငွေကောက်ခံမည့်ရက်', dayjs(data?.cash_collection_date)?.format('YYYY/MM/DD') ?? ''],
  //   ['နောက်တကြိမ်ငွေသွင်းရမည့်ရက်', dayjs(data?.next_deposit_date)?.format('YYYY/MM/DD') ?? ''],
  //   ['အဖွဲ့ဝင်အရေအတွက်', data?.active_member_count ?? ''],
  //   ['အဖွဲ့ဝင်တယောက်စီအတွက်ငွေပမာဏ', data?.subscription_per_member ?? ''],
  //   ['ငွေလက်ခံပုံအမျိုးအစား', data?.received_method ?? ''],
  // ];

  const remark_note = `လက်မှတ်ထိုပြီးပါက ငွေသွင်းပမာဏနှင့်ညီမျှသော ပွိုင့်${data?.credit_point} အားကော်မတီအကောင့်ထံသို့ထည့်သွင်းပါမည်။`;

  const getEachDonorAmount = (cash_account) => {
    let obj = {};
    Object.entries(cash_account).map(([key, value]) => {
      donors && donors.length &&
        donors.map(item => {
          if (key === item.code) {
            // arr.push(`${item.label} - ${value}`);
            obj[`${item.label}`] = value;
          }
        })
    })

    return obj
  }

  React.useEffect(() => {
    refreshMetaData(['donor']);
    if (data) {
      phraseMutiDonorText(getEachDonorAmount(data?.cash_details));
    }
  }, [props.isOpen])

  return (
    <TYPrintPreviewDialog
      open={props.isOpen}
      isOpen={props.isOpen}
      handleClose={props.handleClose}
    >
      <TYPrintPage style={{ py: '20px' }}>
        <Box sx={{ position: 'relative', height: '100%' }}>
          <TYPrintTitle title="Deposit SLIP" id={data?.deposit_id} style={{ marginBottom: '10px' }} textStyle={{ fontFamily: 'Poppins' }} />
          <InfoGridView data={infoGrid} />
          {/* <DepositGridView data={depositGrid} /> */}
          <Box sx={{ borderTop: '1px solid #D6D6D6', borderBottom: '1px solid #D6D6D6', padding: '5px 0' }}>
            
              <Typography>
                ကော်မတီမှ စရံငွေ {formatVal(data?.cash_amount, "number")} ကိို “ထွန်ယက် လီမိတက်” ထံသို့ {formatVal(data?.deposit_date, 'date')} နေ့တွင်  
                {`${data?.received_method === 'Bank' ? ` “${data?.bank_name ?? '..........................'}“ ဘဏ်မှတစ်ဆင့် ငွေလွဲအမှတ်စဥ် ${data?.transaction_no ?? '..........................'} ဖြင့် ` : ' '}`}
                လာရောက်ပေးသွင်းပြီးနောက် “ထွန်ယက် လီမိတက်” မှ ပွိုင့် {formatVal(data?.credit_point, "number")} ကို ကော်မတီထံသို့ ပြန်လည်လွှဲပြောင်းပေးလိုက်ပါသည်။ ကော်မတီမှ ငွေပြန်ကောက်ရမည့်နေ့မှာ {dayjs(data?.cash_collection_date)?.format('YYYY/MM/DD') ?? '..........................'} ဖြစ်ပါသည်။ ထွန်ယက်သို့ နောက်တစ်ကြိမ်စရံငွေပေးသွင်းရမည့် နေ့မှာ {dayjs(data?.next_deposit_date)?.format('YYYY/MM/DD') ?? '..........................'} ဖြစ်ပါသည်။
              </Typography>

            <Typography>{multiDonorText}</Typography>
          </Box>
          <Box sx={{ width: '100%', my: 2, mt: 6 }}>
            <LabeledText label={'နည်းပညာအသုံးပြုခ'} value={data?.amount.toLocaleString()} />
            <LabeledText label={'စရံငွေပမာဏ'} value={data?.cash_amount.toLocaleString()} />
            <TotalAmountLabeledText label={'စုစုပေါင်း'} value={(data?.amount + data?.cash_amount).toLocaleString()} />
          </Box>
          <Box sx={{ mt: '20px' }}>
            <Typography sx={{ my: 2, fontFamily: '"Poppins"', textAlign: 'center', color: 'gray' }}>{remark_note}</Typography>
          </Box>
          <Box sx={{ position: 'absolute', display: "flex", justifyContent: 'flex-end', flexDirection: 'column' , width: '100%' }}>
            <SignatureBox boxStyle={{ rowGap: '1.2cm' }}>
              <SignatureSection signatureBy="လက်မှတ် (ထွန်ယက် လီမိတက်”)" infoList={['အမည်', 'ရာထူး', 'ဖုန်းနံပါတ်']} typoSx={{ fontFamily: '"Poppins"' }} />
              <SignatureSection signatureBy="လက်မှတ် (ကော်မတီ)" infoList={['အမည်', 'မှတ်ပုံတင် အမှတ်', 'ဖုန်းနံပါတ်']} typoSx={{ fontFamily: '"Poppins"' }} />
              <SignatureSection signatureBy="သက်သေခံလက်မှတ် (ထွန်ယက် လီမိတက်”)" infoList={['အမည်', 'ရာထူး', 'ဖုန်းနံပါတ်']} typoSx={{ fontFamily: '"Poppins"' }} />
              <SignatureSection signatureBy="သက်သေခံလက်မှတ် (ကော်မတီ)" infoList={['အမည်', 'မှတ်ပုံတင် အမှတ်', 'ဖုန်းနံပါတ်']} typoSx={{ fontFamily: '"Poppins"' }} />
            </SignatureBox>
          <Typography sx={{ fontFamily: '"Poppins"', textAlign: 'left', color: 'gray' }}>Created by {data?.created_by} on {data?.created_date}</Typography>
          </Box>
        </Box>
      </TYPrintPage>
    </TYPrintPreviewDialog>
  );
};

const CommitteeInfoText = ({ label, value }) => {
  return (
    <Grid container direction="row" sx={{ mb: 2, display: 'flex' }}>
      <Grid item xs={7} md={7} sm={7}>
        <Typography sx={{ m: 0, fontFamily: '"Poppins"', fontSize: '12px', fontStyle: 'normal', lineHeight: 'normal', fontWeight: 400 }}>{`${label} -`}</Typography>
      </Grid>
      <Grid item xs={5} md={5} sm={5}>
        <Typography sx={{ m: 0, fontFamily: '"Poppins"', fontSize: '12px', fontStyle: 'normal', lineHeight: 'normal' }}>{value}</Typography>
      </Grid>
    </Grid>
  );
}

const InfoGridView = ({ data }) => {
  const committee = data?.committee;
  const office = data?.office;

  return (
    <Grid container direction='row'>
      <Grid item xs={6} md={6} sm={6}>
        {
          committee && committee.length !== 0 && committee.map(info => {
            return (
              <CommitteeInfoText key={info[0]} label={info[0]} value={info[1]} />
            )
          })
        }
      </Grid>
      <Grid item xs={9} md={2} sm={1}></Grid>
      <Grid item xs={3} md={4} sm={5}>
        <Box sx={{ border: "1px solid rgba(0, 0, 0, 0.20)", px: 4, borderRadius: '6px', pt: 2, }}>
          {
            office && office.length !== 0 && office.map(info => {
              return (
                <CommitteeInfoText key={info[0]} label={info[0]} value={info[1]} />
              )
            })
          }
        </Box>
      </Grid>
    </Grid>
  );
}

const LabeledText = ({ label, value }) => {
  return (
    <Grid container direaction="row" sx={{ px: 2 }}>
      <Grid item xs={6} md={6} sm={6}>
        <Typography sx={{ m: 0, fontFamily: '"Poppins"' }}>{label}</Typography>
      </Grid>
      <Grid item xs={6} md={6} sm={6} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Typography sx={{ m: 0, fontFamily: '"Poppins"', fontSize: 12 }}>{`${value} MMK`}</Typography>
      </Grid>
    </Grid>
  );
}

const TotalAmountLabeledText = ({ label, value }) => {

  return (
    <Grid container direaction="row" sx={{ px: 2, borderTop: "1px solid rgba(0, 0, 0, 0.12)", borderTopStyle: 'dashed', pt: 2 }}>
      <Grid item xs={6} md={6} sm={6}>
        <Typography variant='caption' sx={{ m: 0, fontFamily: '"Poppins"' }}>{label}</Typography>
      </Grid>
      <Grid item xs={6} md={6} sm={6} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Typography variant='caption' sx={{ m: 0, fontFamily: '"Poppins"', fontSize: 12 }}>{`${value} MMK`}</Typography>
      </Grid>
    </Grid>
  )
}

// const DepositGridView = ({ data }) => {
//   return (
//     <Grid sx={{ width: '100%', border: "1px solid rgba(0, 0, 0, 0.20)", borderRadius: '6px', px: 4, mt: 2 }}>
//       <Box sx={{
//         width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
//         alignItems: 'center', columnGap: '10px', rowGap: '20px', p: 4
//       }}>
//         {
//           data && data.length && data.map(info => {
//             return (
//               <Box key={info[0]}>
//                 <Typography variant="caption" sx={{ m: 0, fontFamily: '"Poppins"' }}>{info[0]}</Typography>
//                 <Typography sx={{ m: 0, fontSize: 12, fontFamily: '"Poppins"' }}>{info[1]}</Typography>
//               </Box>
//             )
//           })
//         }
//       </Box>
//     </Grid>
//   )
// }

export default DepositDetailPrintPreview;
