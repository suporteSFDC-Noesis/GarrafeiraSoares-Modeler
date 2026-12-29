"use strict";

///////////////////////////////////////////////////////////////////////////////////////////////
//                 IMPORTANT - DO NOT MODIFY AUTO-GENERATED CODE OR COMMENTS                 //
//Parts of this file are auto-generated and modifications to those sections will be          //
//overwritten. You are allowed to modify:                                                    //
// - the tags in the jsDoc as described in the corresponding section                         //
// - the function name and its parameters                                                    //
// - the function body between the insertion ranges                                          //
//         "Add your customizing javaScript code below / above"                              //
//                                                                                           //
// NOTE:                                                                                     //
// - If you have created PRE and POST functions, they will be executed in the same order     //
//   as before.                                                                              //
// - If you have created a REPLACE to override core function, only the REPLACE function will //
//   be executed. PRE and POST functions will be executed in the same order as before.       //
//                                                                                           //
// - For new customizations, you can directly modify this file. There is no need to use the  //
//   PRE, POST, and REPLACE functions.                                                       //
//                                                                                           //
///////////////////////////////////////////////////////////////////////////////////////////////

/**
 * Use the following jsDoc tags to describe the BL function. Setting these tags will
 * change the runtime behavior in the mobile app. The values specified in the tags determine
 * the name of the contract file. The filename format is “@this . @function .bl.js”.
 * For example, LoVisit.BeforeLoadAsync.bl.js
 * -> function: Name of the businessLogic function.
 * -> this: The LO, BO, or LU object that this function belongs to (and it is part of the filename).
 * -> kind: Type of object this function belongs to. Most common value is "businessobject".
 * -> async: If declared as async then the function should return a promise.
 * -> param: List of parameters the function accepts. Make sure the parameters match the function signature.
 * -> module: Use CORE or CUSTOM. If you are a Salesforce client or an implementation partner, always use CUSTOM to enable a seamless release upgrade.
 * -> maxRuntime: Maximum time this function is allowed to run, takes integer value in ms. If the max time is exceeded, error is logged.
 * -> returns: Type and variable name in which the return value is stored.
 * @function myValidateGasoCredit
 * @this BoOrder
 * @kind businessobject
 * @namespace CUSTOM
 * @param {messageCollector} messageCollector
 * @description GASO US 61629: ao libertar a encomenda, as mesmas regras de crédito do browser (GASO_OrderRules).
 */
function myValidateGasoCredit(messageCollector){
    var me = this;
    ///////////////////////////////////////////////////////////////////////////////////////////////
    //                                                                                           //
    //               Add your customizing javaScript code below.                                 //
    //                                                                                           //
    ///////////////////////////////////////////////////////////////////////////////////////////////

    // Só ao libertar e fora de P.P. (condição 1 ou 20). A Ação é a do próprio cliente; o crédito (GASO_OrderCredit__c) é o
    // Saldo Provisório ou o Saldo Disponível do titular do crédito (o cliente principal, numa filial), menos as encomendas
    // já libertadas desse titular que o Artsoft ainda não aceitou (gasoPendingOrders). O total com IVA pode exceder o
    // crédito em 1 €; um crédito negativo bloqueia sempre. A comparação é feita em cêntimos inteiros, porque em vírgula
    // flutuante 0,36 + 1 é menor do que 1,36 e bloquearia um total exatamente no limite. A sincronização grava os números
    // vazios como 0, por isso um cliente sem crédito no Salesforce fica com crédito 0 e é bloqueado com a mesma mensagem.
    var orderer = me.getLuOrderer();
    if (me.getValidateForRelease() != "1" || !Utils.isDefined(orderer) || ["1", "20"].indexOf(orderer.getGasoPaymentCondition()) >= 0) {
        return;
    }

    var euros = function (value) { return value.toFixed(2).replace(".", ","); };
    var error;
    if (["01", "05", "06", "07"].indexOf(orderer.getGasoAction()) >= 0) {
        error = { "messageID": "GasoCreditBlockedAction", "messageParams": { "action": orderer.getGasoActionText() } };
    }
    else {
        var available = Utils.round(Number(orderer.getGasoOrderCredit()) - Number(orderer.getGasoPendingOrders() || 0), 2, ROUNDING_TYPE.FINANCIAL);
        var total = Utils.round(Number(me.getGrossTotalValue() || 0), 2, ROUNDING_TYPE.FINANCIAL);
        if (available < 0 || Math.round(total * 100) > Math.round(available * 100) + 100) {
            error = { "messageID": "GasoCreditExceeded", "messageParams": { "total": euros(total), "available": euros(available) } };
        }
    }

    if (Utils.isDefined(error)) {
        error.level = "error";
        error.objectClass = "BoOrder";
        error.simpleProperty = "grossTotalValue";
        messageCollector.add(error);
        me.setSetPhaseInBeforeSave("0");
        me.setValidateForRelease("0");
        me.setReleaseTime(Utils.getMinDate());
    }

    ///////////////////////////////////////////////////////////////////////////////////////////////
    //                                                                                           //
    //               Add your customizing javaScript code above.                                 //
    //                                                                                           //
    ///////////////////////////////////////////////////////////////////////////////////////////////
}
