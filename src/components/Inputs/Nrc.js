import React from "react";
import { Box } from "@mui/system";
import Dropdown from "./Dropdown";
import TextBox from "./TextBox";
import nrcData from '../../configs/_nrc_data.json';
import { Typography } from "@mui/material";

const stateNumbers = nrcData.nrcStates.map(state => {
    return { id: state.id, label: state.number.mm, mm: state.number.mm, en: state.number.en }
});

const townships = nrcData.nrcTownships.map(township => {
    return { id: township.id, label: township.short.mm, mm: township.short.mm, en: township.short.en, stateId: township.stateId }
});

const types = nrcData.nrcTypes.map(type => {
    return { id: type.id, label: type.name.mm, mm: type.name.mm, en: type.name.en }
});

/**
 * ## NRCBox
 * @param {("create"|"edit")} mode 
 * @param {String} iniValue (Optional)
 * @param {Event} onChange
 * @param {String} errMsg Error Message
 * @param {Object} sx
 */
function NRCBox(props) {
    const [NRCTownships, setNRCTownships] = React.useState(townships);
    const [NRCNumber, setNRCNumber] = React.useState("");
    const [NRCTspIniVal, setNRCTspIniVal] = React.useState({ label: '' });
    const [output, setOutput] = React.useState({ 
        stateNum: { mm: '', en: '' }, 
        townshipCode: { mm: '', en: '' }, 
        nrcType: { mm: '', en: '' }, 
        nrcNum: '' 
    });

    function onStateNumberSelect(stateNum) {
        setOutput(prevState => ({ 
            ...prevState, 
            stateNum: { mm: stateNum?.mm || '', en: stateNum?.en || ''},
            townshipCode: { mm: '', en: '' }
        }));

        const tsps = townships.filter(township => {
            return township.stateId == stateNum?.id
        });
        setNRCTownships(tsps);
        setNRCTspIniVal({ label: '' });
    }

    function onTownshipSelect(township) {
        setOutput(prevState => ({ ...prevState, townshipCode: { mm: township?.mm || '', en: township?.en || '' }}));
    }

    function onNRCTypeChange(type) {
        setOutput(prevState => ({ ...prevState, nrcType: { mm: type?.mm || '', en: type?.en || ''}}));
    }

    function onNRCNumberChange(number) {
        const val = getValidatedNRCNumber(number);
        setNRCNumber(val);
        setOutput(prevState => ({ ...prevState, nrcNum: val}));
    }

    function getOutput() {
        const result = { mm: '', en: '' };

        const isEveryValueFilled = Object.values(output).every(item => { 
            return typeof item == 'object' ? item.mm && item.en : Boolean(item) 
        });

        if(isEveryValueFilled) {
            result.mm = `${output.stateNum.mm}/${output.townshipCode.mm}(${output.nrcType.mm})${output.nrcNum}`;
            result.en = `${output.stateNum.en}/${output.townshipCode.en}(${output.nrcType.en})${output.nrcNum}`;
        }

        return result;
    }

    React.useEffect(() => {
        if(typeof props.onChange != 'function') return;

        props.onChange(getOutput());
    }, [output]);

    React.useEffect(() => {
        if(props.mode == "edit" && props.iniValue) {
            const iniValue = props.mode == "edit" ? getNRCInBothLang(props.iniValue) : '';
            onStateNumberSelect(iniValue.stateNum);
            onTownshipSelect(iniValue.townshipCode);
            onNRCTypeChange(iniValue.nrcType);
            onNRCNumberChange(iniValue.nrcNum);
            setNRCTspIniVal({ ...iniValue.townshipCode, label: iniValue.townshipCode.mm })
        }
    }, []);

    return (
        <Box sx={{ ...props.sx ?? {}, display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {/* State Number*/}
                <Dropdown
                    dataSource={ stateNumbers }
                    iniValue={{ ...output.stateNum, label: output.stateNum.mm }}
                    selectedOption={ onStateNumberSelect }
                    label="State"
                    errMsg={Boolean(props.errMsg) && Boolean(!output.stateNum.mm)}
                />

                {/* Township */}
                <Dropdown
                    dataSource={ NRCTownships }
                    iniValue={ NRCTspIniVal }
                    selectedOption={ onTownshipSelect }
                    label="Township"
                    fullWidth={ true }
                    errMsg={Boolean(props.errMsg) && Boolean(!output.townshipCode.mm)}
                />

                {/* NRC Type */}
                <Dropdown
                    dataSource={ types }
                    iniValue={{ ...output.nrcType, label: output.nrcType.mm }}
                    selectedOption={ onNRCTypeChange }
                    label="Type"
                    fullWidth={ true }
                    errMsg={Boolean(props.errMsg) && Boolean(!output.nrcType.mm)}
                />

                {/* NRC Number */}
                <TextBox 
                    label="Number" 
                    onChange={ (e) => onNRCNumberChange(e.target.value) } 
                    value={NRCNumber} errMsg={Boolean(props.errMsg) && Boolean(!output.nrcNum)}
                />
            </Box>
            { props. errMsg && <Typography sx={{ color: '#dc3545', margin: 0, padding: 0, fontSize: 10 }}>{ props.errMsg }</Typography> }
        </Box>
    )
}

function splitNRCStr(inputNRCStr) {
    const [stateNum="", townshipAndNumStr=""] = inputNRCStr.split("/");
    const [townshipCode="", nrcNum=""] = townshipAndNumStr.split(/\(.*\)/);
    const nrcType = /\(([^)]+)\)/.exec(inputNRCStr)?.[1] ?? "";

    return {
        stateNum,
        townshipCode, 
        nrcType,
        nrcNum
    }
}

function getNRCInBothLang(inputNRCStr) {
    const { stateNum, townshipCode, nrcType, nrcNum } = splitNRCStr(inputNRCStr);
    const output = {
        stateNum: { id: '', mm: '', en: '' },
        townshipCode: { mm: '', en: '', stateId: '' },
        nrcType: { mm: '', en: '' },
        nrcNum
    }

    const stateLength = nrcData.nrcStates.length;
    const townshipLength = nrcData.nrcTownships.length;
    const nrcTypeLenth = nrcData.nrcTypes.length;

    // Map NRC State Number
    for(let i=0; i<stateLength; i++) {
        const { en, mm } = nrcData.nrcStates[i]["number"]
        if([en, mm].includes(stateNum)) {
            output.stateNum.id = nrcData.nrcStates[i]["id"];
            output.stateNum.mm = mm;
            output.stateNum.en = en;
            break;
        }
    }

    // Map NRC Township short code
    for(let j=0; j<townshipLength; j++) {
        const { en, mm } = nrcData.nrcTownships[j]["short"];
        if([en, mm].includes(townshipCode)) {
            output.townshipCode.mm = mm;
            output.townshipCode.en = en;
            output.townshipCode.stateId = nrcData.nrcTownships[j]["stateId"]
            break;
        }
    }

    // Map NRC Type
    for(let k=0; k<nrcTypeLenth; k++) {
        const { en, mm } = nrcData.nrcTypes[k]["name"];
        if([en, mm].includes(nrcType)) {
            output.nrcType.mm = mm;
            output.nrcType.en = en;
            break;
        }
    }

    return output;
}

function getValidatedNRCNumber(str) {
    let output = str.length > 6 ? str.slice(0, 6) : str;
    return output.replace(/\D/, "");
}

export default NRCBox;