import { Dialog, Typography } from "@mui/material";
import { Box } from "@mui/system";
import PrintIcon from '@mui/icons-material/Print';
import CloseIcon from '@mui/icons-material/Close';
import React from "react";
import StyledIconButton from "../Buttons/StyledIconButton";
import ReactToPrint from "react-to-print";
import envSetting from "../../configs/_setting";

const A4Size = {
    width: 21,
    height: 29.7,
    unit: 'cm'
};

const signatureBoxStyle = `
    .signature-box:nth-child(even) {
        justify-self: end;
    }
`;

/**
 * ## TYPrintPreviewDialog
 * @param {Boolean} isOpen 
 * @param {Event} handleClose
 * @param {Array} actionButtonList Action button list on top of dialog
 * @returns 
 */
const TYPrintPreviewDialog = (props) => {
    let compToPrintRef = React.useRef();

    return (
        <Dialog open={props.isOpen} maxWidth="lg">
            <style>{signatureBoxStyle}</style>

            {/* Action Bar */}
            <Box sx={{ background: 'white', padding: '10px 20px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', borderBottom: '1px solid rgba(100, 100, 100, 0.1)', position: 'sticky', top: 0, left: 0, zIndex: 4 }}>
                <Box sx={{ display: 'flex', gap: '10px' }}>{props.actionButtonList}</Box>
                <span style={{ color: 'gray', margin: '0 20px' }}>|</span>
                <ReactToPrint
                    trigger={() => <StyledIconButton label="Print">
                        <PrintIcon sx={{ color: 'black' }} />
                    </StyledIconButton>}
                    content={() => compToPrintRef}
                />
                <StyledIconButton label="Close" onClick={props.handleClose}>
                    <CloseIcon sx={{color: 'black'}}/>
                </StyledIconButton>
            </Box>

            {/* Content */}
            <Box style={{ width: "100%", backgroundColor: 'white', boxSizing: 'border-box', margin: 0, padding: 0 }} ref={(el) => (compToPrintRef = el)}>
                {props.children}
            </Box>
        </Dialog>
    )
}

/**
 * ## TYPrintPage
 * @param {Number} curPage (Option) Current page
 * @param {Number} totalPage (Option) Total page
 * @returns 
 */
export const TYPrintPage = (props) => {
    return (
        <Box sx={{ padding: 0, boxSizing: 'border-box', width: `${A4Size.width}${A4Size.unit}`, height: `${A4Size.height}${A4Size.unit}`, bgcolor: 'white', display: 'flex', flexDirection: 'column', color: 'black' }}>
            <PageHeader />
            <Box sx={{ padding: '50px', flexGrow: '1', ...props.style }}>
                {
                    props.children
                }
            </Box>
            <PageFooter curPage={props.curPage} totalPage={props.totalPage} />
        </Box>
    )
}

export const TYPrintTitle = ({ title = "", id = "", style={}, textStyle={} }) => {
    return (
        <Box sx={{marginBottom: '40px', ...style}}>
            <Typography variant="h5" sx={{m: 0, textTransform: 'uppercase', textAlign: 'center', ...textStyle }}>
                {title}
            </Typography>
            {
                id && id !== "" && (
                    <Typography sx={{textAlign: 'center', m: 0, fontSize: 14, fontWeight: 600, ...textStyle }}>
                        {`#${id}`}
                    </Typography>
                )
            }
        </Box>
    )
}

export const SignatureBox = ({ children, boxStyle={} }) => {
    return (
        <div style={{ marginTop: '1cm', display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: '2cm', columnGap: '20px', ...boxStyle }}>
            {children}
        </div>
    )
}

/**
 * ## SignatureSection
 * @param {String} signatureBy Name of signature under sign underline
 * @param {Array} infoList Other attribute. Like name, nrc no under name of signature
 * @param {Object} sx
 * @returns 
 */
export const SignatureSection = ({ signatureBy = "", infoList = [], sx = {}, typoSx = {} }) => {
    return (
        <div className="signature-box" style={{ display: 'flex', flexDirection: 'column', gap: '10px', ...sx }}>
            <Box>
                <Box sx={{ height: '1px', borderBottom: '1px solid black', width: '200px' }} />
                <Typography variant="caption" sx={{ ...typoSx}}>{signatureBy}</Typography>
            </Box>
            {
                infoList.map(item => {
                    return <Typography variant="caption" key={item} sx={{ m: 0, ...typoSx }}>{item} :</Typography>
                })
            }
        </div>
    )
}

const PageHeader = () => {
    return (
        <Box sx={{ display: 'flex', alignItems: 'center', padding: '10px', borderBottom: `2px solid #fec35a`, justifyContent: 'center', gap: '20px' }}>
            <img src={envSetting.logo} width='100px' height='90px' />
            <Box>
                <Typography variant="h1">ထွန်ယက်လီမီတက်</Typography>
                <Typography variant="h3" fontFamily="Noto Sans Myanmar">“မျှဝေခံစား အတူတိုးပွား”</Typography>
            </Box>
        </Box>
    )
}

const PageFooter = ({ curPage = null, totalPage = null }) => {
    return (
        <>
            <div style={{ borderBottom: '1px dashed black', marginTop: '20px' }}></div>
            <Box sx={{ padding: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <FooterCaption text="ထွန်ယက်လီမီတက်, DICA#:118421531" />
                <FooterCaption text="အမှတ် ၂၄၊ ဆရာစံလမ်း၊ ဗဟန်းမြို့နယ်၊ ရန်ကုန်မြို့။" />
                <FooterCaption text="ဖုန်းနံပါတ် : +95(9) 897 446667, အီးမေးလ်: info@tunyat.com" />
                {
                    curPage && totalPage && <Typography variant="caption">{curPage} / {totalPage}</Typography>
                }
            </Box>
        </>
    )
}

const FooterCaption = ({ text }) => {
    return (
        <Typography sx={{ m: 0, fontSize: 14, fontWeight: 600 }}>{text}</Typography>
    )
}

export default TYPrintPreviewDialog;